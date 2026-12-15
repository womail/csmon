import { mineItem } from "./mine";
import { independentSourceCount } from "./syndication";
import type { Story } from "./cluster";
import type { Report, ReportStory } from "./reports";
import type { TimeRange } from "./types";

/** Local instruct model recommended for an optional synopsis rephrase. Stories stay on this machine. */
export const RECOMMENDED_REPORT_MODEL = "qwen2.5:7b-instruct";

const CVE_RE = /CVE-\d{4}-\d{4,}/gi;
const MAX_ELEMENTS = 8;
const MAX_SOURCE_NAMES = 6;

export const REPORT_RANGE_LABEL: Record<TimeRange, string> = {
  "1h": "the last hour",
  "6h": "the last 6 hours",
  "24h": "the last 24 hours",
  "7d": "the last 7 days",
  all: "all stored dates",
};

/** Pull the keywords out of a palette line. Null when the line is not this command. */
export function reportPhraseFromCommand(raw: string): string | null {
  const text = raw.trim();
  const match = /^(?:make me a report of|report of)\s*(.*)$/i.exec(text);
  if (!match) return null;
  return (match[1] ?? "").trim().slice(0, 240);
}

function utcDay(ts: number) {
  return new Date(ts).toISOString().slice(0, 10);
}

function storyCves(story: Story) {
  const found = new Set<string>();
  for (const item of story.items) {
    for (const cve of mineItem(item).cves) found.add(cve.toUpperCase());
  }
  return [...found];
}

function elementOf(story: Story): { key: string; label: string } {
  const cve = storyCves(story)[0];
  if (cve) return { key: `cve:${cve}`, label: cve };
  const place = story.locations.find((name) => name.trim());
  if (place) return { key: `place:${place.toLowerCase()}`, label: place };
  const topic = story.topics.find((name) => name.trim());
  if (topic) return { key: `topic:${topic.toLowerCase()}`, label: topic };
  return { key: `story:${story.id}`, label: story.title.trim() || "Untitled" };
}

export type ReportElement = {
  key: string;
  label: string;
  stories: Story[];
};

/** Group stories that share a CVE, otherwise a place, otherwise a topic. */
export function reportElements(stories: Story[]): ReportElement[] {
  const groups = new Map<string, ReportElement>();
  for (const story of stories) {
    const element = elementOf(story);
    const existing = groups.get(element.key);
    if (existing) existing.stories.push(story);
    else groups.set(element.key, { key: element.key, label: element.label, stories: [story] });
  }
  return [...groups.values()].sort((a, b) => {
    const weight =
      b.stories.reduce((sum, story) => sum + independentSourceCount(story.items), 0) -
      a.stories.reduce((sum, story) => sum + independentSourceCount(story.items), 0);
    if (weight) return weight;
    const latest = Math.max(...b.stories.map((story) => story.latestAt)) - Math.max(...a.stories.map((story) => story.latestAt));
    return latest;
  });
}

function sourceNames(stories: Story[], sourceName: (id: number) => string) {
  const names: string[] = [];
  const seen = new Set<string>();
  for (const story of stories) {
    for (const id of story.sourceIds) {
      const name = sourceName(id).trim() || "source";
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      names.push(name);
    }
  }
  return names;
}

function span(stories: Story[]) {
  const times = stories.map((story) => story.latestAt).filter((ts) => ts > 0);
  if (!times.length) return "date not stored";
  const from = Math.min(...times);
  const to = Math.max(...times);
  if (utcDay(from) === utcDay(to)) return utcDay(from);
  return `${utcDay(from)} to ${utcDay(to)}`;
}

function lead(stories: Story[], sourceName: (id: number) => string) {
  const story = [...stories].sort((a, b) => b.latestAt - a.latestAt)[0];
  if (!story) return "";
  const name = sourceName(story.sourceIds[0] ?? -1);
  const title = story.title.trim() || "Untitled";
  return `Lead: “${title}” (${name}).`;
}

function elementSentence(element: ReportElement, sourceName: (id: number) => string) {
  const names = sourceNames(element.stories, sourceName);
  const shown = names.slice(0, MAX_SOURCE_NAMES);
  const extra = names.length - shown.length;
  const who = shown.length
    ? `${shown.join(", ")}${extra > 0 ? `, and ${extra} more` : ""}`
    : "sources not named";
  const count = element.stories.length;
  return `${element.label}. ${count} ${count === 1 ? "story" : "stories"} from ${who}, ${span(element.stories)}. ${lead(element.stories, sourceName)}`;
}

export function buildReportSynopsis(input: {
  phrase: string;
  deskLabel: string;
  range: TimeRange;
  stories: Story[];
  sourceName: (id: number) => string;
}): { title: string; synopsis: string } {
  const phrase = input.phrase.trim().slice(0, 240);
  const title = (phrase || `${input.deskLabel} · ${REPORT_RANGE_LABEL[input.range]}`).slice(0, 80);
  const elements = reportElements(input.stories);
  const named = elements.slice(0, MAX_ELEMENTS);
  const rest = elements.length - named.length;
  const names = sourceNames(input.stories, input.sourceName);
  const keyword = phrase ? ` Keywords “${phrase}”.` : "";
  const scope = `This report introduces ${named.length} ${named.length === 1 ? "element" : "elements"} in ${input.stories.length} ${input.stories.length === 1 ? "story" : "stories"} from ${names.length} ${names.length === 1 ? "source" : "sources"}, published ${span(input.stories)}.${keyword} Desk ${input.deskLabel}, ${REPORT_RANGE_LABEL[input.range]}.`;
  const body = named.map((element) => elementSentence(element, input.sourceName));
  const more =
    rest > 0
      ? `${rest} more ${rest === 1 ? "element is" : "elements are"} in the body and ${rest === 1 ? "is" : "are"} not named in this introduction.`
      : "";
  return { title, synopsis: [scope, ...body, more].filter(Boolean).join("\n\n") };
}

/** True when a rephrase did not add a CVE id or collapse into an empty line. */
export function synopsisKeepsEvidence(rewrite: string, evidence: string) {
  const next = rewrite.replace(/\s+/g, " ").trim();
  if (next.length < 40 || next.length > 4000) return false;
  const allowed = new Set((evidence.match(CVE_RE) ?? []).map((cve) => cve.toUpperCase()));
  const used = (next.match(CVE_RE) ?? []).map((cve) => cve.toUpperCase());
  return used.every((cve) => allowed.has(cve));
}

function storyLine(story: ReportStory) {
  const names = story.sources.map((source) => source.name).filter(Boolean);
  const when = story.latestAt > 0 ? utcDay(story.latestAt) : "date not stored";
  const bits = [names.join(", "), when, story.confidence].filter(Boolean);
  return bits.join(" · ");
}

export function reportMarkdown(report: Pick<Report, "title" | "synopsis" | "stories">) {
  const lines = [`# ${report.title.trim() || "Report"}`, ""];
  if (report.synopsis?.trim()) {
    lines.push("## Synopsis", "", report.synopsis.trim(), "");
  }
  lines.push("## Stories", "");
  for (const story of report.stories) {
    lines.push(`### ${story.title.trim() || "Untitled"}`, "", storyLine(story), "");
    if (story.summary?.trim()) lines.push(story.summary.trim(), "");
    if (story.url) lines.push(story.url, "");
  }
  return `${lines.join("\n").trim()}\n`;
}

export function reportDownloadName(title: string, ext: "md") {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${slug || "report"}.${ext}`;
}
