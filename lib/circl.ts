import { cveIdsFromText } from "./nvd";

/** Public CIRCL Vulnerability-Lookup API. No key. CIRCL logs queries for their own stats. */
export const CIRCL_API = "https://vulnerability.circl.lu/api";

const CVE_EXACT = /^CVE-\d{4}-\d{4,7}$/i;

export type CirclSighting = {
  type: string;
  /** http(s) URL when the sighting names one, otherwise a short source label. */
  source: string | null;
  created: string;
  note: string | null;
};

export type CirclBrief = {
  cve: string;
  /** Sightings of every type. */
  total: number;
  exploited: number;
  /** Published proof of concept. */
  poc: number;
  recent: CirclSighting[];
  url: string;
};

/** How CIRCL's exploited sightings line up with the loaded CISA KEV catalog. */
export type CirclAgreement = "both-exploited" | "sighting-only" | "kev-only" | "unmarked";

export function circlAgreement(exploited: number, inKev: boolean): CirclAgreement {
  if (exploited > 0 && inKev) return "both-exploited";
  if (exploited > 0) return "sighting-only";
  if (inKev) return "kev-only";
  return "unmarked";
}

export function circlAgreementLabel(kind: CirclAgreement): string {
  switch (kind) {
    case "both-exploited":
      return "CIRCL exploited sightings and CISA KEV both record exploitation.";
    case "sighting-only":
      return "CIRCL records exploited sightings. This CVE is absent from the loaded CISA KEV catalog.";
    case "kev-only":
      return "CISA KEV records exploitation. CIRCL sightings have no exploited report.";
    default:
      return "CIRCL sightings and CISA KEV both leave this CVE unmarked as exploited.";
  }
}

export function circlVulnUrl(cve: string) {
  return `https://vulnerability.circl.lu/vuln/${cve}`;
}

/** Advisory id from a Vulnerability-Lookup permalink, such as `rhsa-2026:102909`. */
export function circlVulnId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "vulnerability.circl.lu") return null;
    const match = parsed.pathname.match(/^\/vuln\/([^/]+)\/?$/i);
    if (!match) return null;
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

export function isCirclFeedUrl(url: string) {
  try {
    return new URL(url).hostname === "vulnerability.circl.lu";
  } catch {
    return false;
  }
}

/** Feed-level author CIRCL stamps on every entry. Not a person. */
export function isCirclFeedAuthor(author: string | null | undefined) {
  return Boolean(author && /vulnerability-lookup|^circl$/i.test(author.trim()));
}

/** Decode the entities CIRCL leaves in Atom titles, then drop tags. */
export function plainFeedText(value: string) {
  const decoded = value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
  return decoded
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * CVE ids stored as their own field (CSAF `cve`, GHSA `aliases`, CERT-FR `cves[].name`,
 * CVE `cveId`). A mention inside a sentence is left out so one advisory does not
 * merge with a different CVE it only names in passing.
 */
export function cveIdsFromCirclRecord(body: unknown): string[] {
  const found = new Set<string>();
  walk(body, 0);
  return [...found].slice(0, 12);

  function walk(node: unknown, depth: number) {
    if (found.size >= 12 || depth > 8 || node == null) return;
    if (typeof node === "string") {
      const text = node.trim();
      if (text.length <= 80 && CVE_EXACT.test(text)) found.add(text.toUpperCase());
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) walk(item, depth + 1);
      return;
    }
    if (typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        if (key === "vulnerability-lookup:linked" || key === "vulnerability-lookup:sightings") continue;
        walk(value, depth + 1);
      }
    }
  }
}

export function parseSightingList(body: unknown): { count: number; rows: CirclSighting[] } {
  const root = body as { metadata?: { count?: unknown }; data?: unknown } | null;
  const count = Number(root?.metadata?.count);
  const data = Array.isArray(root?.data) ? root.data : [];
  const rows: CirclSighting[] = [];
  for (const row of data) {
    if (!row || typeof row !== "object") continue;
    const record = row as Record<string, unknown>;
    const type = typeof record.type === "string" ? record.type.trim() : "";
    if (!type) continue;
    const rawSource = typeof record.source === "string" ? record.source.trim() : "";
    const note = typeof record.content === "string" ? record.content.replace(/\s+/g, " ").trim().slice(0, 180) : "";
    rows.push({
      type,
      source: rawSource ? rawSource.slice(0, 300) : null,
      created: typeof record.creation_timestamp === "string" ? record.creation_timestamp.slice(0, 10) : "",
      note: note || null,
    });
  }
  return { count: Number.isFinite(count) && count >= 0 ? count : rows.length, rows };
}

export function dedupeSightings(rows: CirclSighting[]): CirclSighting[] {
  const seen = new Set<string>();
  const out: CirclSighting[] = [];
  for (const row of rows) {
    const key = `${row.type}|${row.source ?? ""}|${row.note ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
  }
  return out;
}

/** Put resolved CVE ids on the title and summary so this advisory clusters with other coverage. */
export function applyCirclCves<T extends { title: string; summary: string | null }>(item: T, cves: string[]): T {
  const have = new Set(cveIdsFromText(item.title, item.summary));
  const missing = cves.map((id) => id.toUpperCase()).filter((id) => CVE_EXACT.test(id) && !have.has(id));
  const unique = [...new Set(missing)].slice(0, 8);
  if (!unique.length) return item;
  const title = `${unique.slice(0, 3).join(", ")} — ${item.title}`.slice(0, 220);
  const summary = `${unique.join(", ")} ${item.summary ?? ""}`.replace(/\s+/g, " ").trim().slice(0, 480);
  return { ...item, title, summary };
}
