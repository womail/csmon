import "server-only";

import { classifyItem } from "./classify";
import { cacheGet, cacheSet } from "./cache";
import {
  CIRCL_API,
  applyCirclCves,
  circlVulnId,
  circlVulnUrl,
  cveIdsFromCirclRecord,
  dedupeSightings,
  isCirclFeedAuthor,
  parseSightingList,
  plainFeedText,
  type CirclBrief,
} from "./circl";
import { mapPool } from "./http";
import { normalizeCveId } from "./nvd";
import { fetchOutbound, readLimited } from "./safe-url";
import type { ScrapedItem } from "./types";
import { APP_UA } from "./version";

const SIGHTING_TTL = 6 * 60 * 60 * 1000;
const ALIAS_TTL = 24 * 60 * 60 * 1000;
/** Advisories resolved per feed refresh. Cached ids make the next pull cheap. */
const ALIAS_CAP = 8;

/** Several feeder refreshes can run at once. Keep CIRCL to two calls at a time. */
let circlActive = 0;
const circlWaiters: (() => void)[] = [];

async function withCirclSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (circlActive >= 2) await new Promise<void>((resolve) => circlWaiters.push(resolve));
  else circlActive += 1;
  try {
    return await fn();
  } finally {
    const next = circlWaiters.shift();
    if (next) next();
    else circlActive -= 1;
  }
}

async function getJson(url: string, maxBytes: number): Promise<unknown | null> {
  return withCirclSlot(async () => {
    const res = await fetchOutbound(url, {
      headers: { "User-Agent": APP_UA, Accept: "application/json" },
      timeoutMs: 15000,
      maxBytes,
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    return JSON.parse(await readLimited(res, maxBytes)) as unknown;
  });
}

async function sightings(cve: string, type: string | null, perPage: number) {
  const query = new URLSearchParams({ vuln_id: cve, per_page: String(perPage) });
  if (type) query.set("type", type);
  const body = await getJson(`${CIRCL_API}/sighting/?${query}`, 400_000);
  return parseSightingList(body);
}

/** Exploited and proof-of-concept sightings for one CVE, cached for six hours. */
export async function fetchCirclBrief(cveId: string): Promise<CirclBrief | null> {
  const id = normalizeCveId(cveId);
  if (!id) return null;
  const key = `circl:sight:${id}`;
  const cached = cacheGet(key);
  if (cached !== null) return cached === "null" ? null : (JSON.parse(cached) as CirclBrief);
  try {
    const exploited = await sightings(id, "exploited", 4);
    const poc = await sightings(id, "published-proof-of-concept", 3);
    const all = await sightings(id, null, 1);
    const brief: CirclBrief = {
      cve: id,
      total: all.count,
      exploited: exploited.count,
      poc: poc.count,
      recent: dedupeSightings([...exploited.rows, ...poc.rows]).slice(0, 5),
      url: circlVulnUrl(id),
    };
    cacheSet(key, "json", JSON.stringify(brief), SIGHTING_TTL);
    return brief;
  } catch {
    return null;
  }
}

/** CVE ids named as fields on one CIRCL advisory. Empty when the record has none. */
export async function fetchCirclAliasCves(vulnId: string): Promise<string[]> {
  const id = vulnId.trim();
  if (!id || id.length > 80) return [];
  const key = `circl:cves:${id.toLowerCase()}`;
  const cached = cacheGet(key);
  if (cached !== null) return cached === "null" ? [] : (JSON.parse(cached) as string[]);
  try {
    const body = await getJson(`${CIRCL_API}/vulnerability/${encodeURIComponent(id)}`, 1_500_000);
    const cves = body ? cveIdsFromCirclRecord(body) : [];
    cacheSet(key, "json", cves.length ? JSON.stringify(cves) : "null", ALIAS_TTL);
    return cves;
  } catch {
    return [];
  }
}

function cleanCirclItem(item: ScrapedItem): ScrapedItem {
  const title = plainFeedText(item.title).slice(0, 220) || item.title;
  const summary = item.summary ? plainFeedText(item.summary).slice(0, 280) || null : null;
  const author = isCirclFeedAuthor(item.author) ? null : item.author;
  return { ...item, title, summary, author };
}

/**
 * CIRCL Atom entries often omit the CVE. Resolve the advisory id, then write the
 * CVE onto the title so the item clusters with news and other CERTs that name it.
 */
export async function enrichCirclItems(feedUrl: string, items: ScrapedItem[]): Promise<ScrapedItem[]> {
  const cleaned = items.map(cleanCirclItem);
  const pending = cleaned
    .filter((item) => circlVulnId(item.url) && !/\bCVE-\d{4}-\d{4,7}\b/i.test(`${item.title} ${item.summary ?? ""}`))
    .slice(0, ALIAS_CAP);
  const aliases = new Map<string, string[]>();
  await mapPool(pending, 2, async (item) => {
    const id = circlVulnId(item.url);
    if (!id) return;
    aliases.set(item.url, await fetchCirclAliasCves(id));
  });
  return cleaned.map((item) => {
    const applied = applyCirclCves(item, aliases.get(item.url) ?? []);
    const classified = classifyItem(applied.title, applied.summary, { feedUrl });
    return {
      ...applied,
      tags: classified.tags,
      topics: classified.topics,
      locations: classified.locations,
    };
  });
}
