import "server-only";

import { applyBoardItemFilters } from "./board-item-filter";
import { defaultBoardFilters, DESKS, type BoardFilters } from "./board-state";
import { clusterItems, type Story } from "./cluster";
import { searchItemIds } from "./evidence";
import { itemInTimeRange } from "./item-freshness";
import { parseQueryLine, parseQueryTree } from "./query-builder";
import { isSourceType } from "./source-types";
import { isFamilyId } from "./topic-families";
import { listItemsByIds, listItemsPublishedSince, listSources } from "./queries";
import { buildReportSynopsis } from "./report-brief";
import { rephraseSynopsis } from "./report-model";
import { independentSourceCount } from "./syndication";
import { rangeStart } from "./time";
import { isDeskId, type TimeRange } from "./types";

const RANGES = new Set<TimeRange>(["1h", "6h", "24h", "7d", "all"]);

export type ReportComposeResult = {
  title: string;
  synopsis: string;
  model: string | null;
  stories: Story[];
};

function asString(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asStringList(value: unknown, max: number) {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === "string").map((entry) => entry.trim()).filter(Boolean).slice(0, max);
}

function coerceFilters(raw: unknown, phrase: string, range: TimeRange): BoardFilters {
  const filters = defaultBoardFilters();
  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const desk = asString(body.desk, 40);
  if (isDeskId(desk)) filters.desk = desk;
  filters.q = phrase;
  filters.range = range;
  filters.topic = asString(body.topic, 80) || null;
  filters.topics = asStringList(body.topics, 8);
  filters.place = asString(body.place, 80) || null;
  filters.tags = asStringList(body.tags, 8);
  filters.nest = asStringList(body.nest, 8);
  filters.vendor = asString(body.vendor, 80) || null;
  filters.person = asString(body.person, 80) || null;
  filters.org = asString(body.org, 80) || null;
  filters.cat = asString(body.cat, 80) || null;
  filters.not = asStringList(body.not, 12);
  filters.cve = asStringList(body.cve, 8);
  filters.fam = asStringList(body.fam, 8).filter(isFamilyId);
  filters.stype = asStringList(body.stype, 8).filter(isSourceType);
  const layer = Number(body.layer);
  filters.layer = Number.isFinite(layer) && layer > 0 ? layer : null;
  filters.ransomware = body.ransomware === true;
  filters.qb = parseQueryTree(asString(body.qb, 2000));
  return filters;
}

function coerce(raw: unknown) {
  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const phrase = asString(body.phrase, 240);
  const rangeRaw = asString(body.range, 8) as TimeRange;
  const range = RANGES.has(rangeRaw) ? rangeRaw : "24h";
  return { phrase, range, filters: coerceFilters(body.filters, phrase, range) };
}

function rankStories(stories: Story[]) {
  return [...stories].sort((a, b) => {
    const sources = independentSourceCount(b.items) - independentSourceCount(a.items);
    if (sources) return sources;
    return b.latestAt - a.latestAt;
  });
}

export async function composeReport(raw: unknown): Promise<ReportComposeResult> {
  const request = coerce(raw);
  const sources = listSources().filter((source) => source.enabled);
  const byId = new Map(sources.map((source) => [source.id, source]));
  const start = rangeStart(request.range);
  const windowItems = listItemsPublishedSince(start, 800);
  const parsed = parseQueryLine(request.phrase);
  const needle = [parsed.text, ...parsed.tree.rules.map((rule) => rule.value)].filter(Boolean).join(" ");
  const searched = needle ? listItemsByIds(searchItemIds(needle, 400)) : [];
  const seen = new Set<number>();
  const pool = [];
  for (const item of [...searched, ...windowItems]) {
    if (seen.has(item.id) || !byId.has(item.sourceId)) continue;
    if (!itemInTimeRange(item, request.range)) continue;
    seen.add(item.id);
    pool.push(item);
  }
  const matched = applyBoardItemFilters(pool, request.filters, byId, { viewDesk: request.filters.desk });
  const stories = rankStories(clusterItems(matched)).slice(0, 40);
  const deskLabel = DESKS.find((desk) => desk.id === request.filters.desk)?.label ?? request.filters.desk;
  const built = buildReportSynopsis({
    phrase: request.phrase,
    deskLabel,
    range: request.range,
    stories,
    sourceName: (id) => byId.get(id)?.name ?? "source",
  });
  if (!stories.length) {
    return { title: built.title, synopsis: "", model: null, stories: [] };
  }
  const rewritten = await rephraseSynopsis(built.synopsis);
  return { title: built.title, synopsis: rewritten.text, model: rewritten.model, stories };
}
