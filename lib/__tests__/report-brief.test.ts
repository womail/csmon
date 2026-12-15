import assert from "node:assert/strict";
import { test } from "node:test";
import type { Story } from "../cluster";
import {
  buildReportSynopsis,
  reportElements,
  reportMarkdown,
  reportPhraseFromCommand,
  synopsisKeepsEvidence,
} from "../report-brief";
import type { Item } from "../types";

function item(partial: Partial<Item> & Pick<Item, "id" | "title" | "sourceId">): Item {
  return {
    externalId: String(partial.id),
    summary: null,
    url: `https://example.com/${partial.id}`,
    author: null,
    publishedAt: 1_700_000_000_000,
    tags: [],
    topics: [],
    locations: [],
    fetchedAt: 1_700_000_000_000,
    ...partial,
  };
}

function story(partial: Partial<Story> & Pick<Story, "id" | "title" | "items">): Story {
  return {
    summary: null,
    url: partial.items[0]?.url ?? "",
    latestAt: 1_700_000_000_000,
    topics: [],
    locations: [],
    tags: [],
    sourceIds: partial.items.map((row) => row.sourceId),
    ...partial,
  };
}

const names: Record<number, string> = { 1: "The Hacker News", 2: "BleepingComputer" };

test("stories that share a CVE are one element in the synopsis", () => {
  const stories = [
    story({
      id: "a",
      title: "Worm uses CVE-2024-3094",
      items: [item({ id: 1, title: "Worm uses CVE-2024-3094", sourceId: 1 })],
    }),
    story({
      id: "b",
      title: "Patch for CVE-2024-3094",
      latestAt: 1_700_086_400_000,
      items: [item({ id: 2, title: "Patch for CVE-2024-3094", sourceId: 2, publishedAt: 1_700_086_400_000 })],
    }),
  ];
  assert.equal(reportElements(stories).length, 1);
  const built = buildReportSynopsis({
    phrase: "xz",
    deskLabel: "Advisories",
    range: "7d",
    stories,
    sourceName: (id) => names[id] ?? "source",
  });
  assert.match(built.synopsis, /CVE-2024-3094/);
  assert.match(built.synopsis, /The Hacker News/);
  assert.match(built.synopsis, /BleepingComputer/);
  assert.match(built.synopsis, /Keywords “xz”/);
  assert.doesNotMatch(built.synopsis, /CVE-1999-0001/);
  assert.equal(built.title, "xz");
});

test("a story without a CVE is introduced by its place", () => {
  const stories = [
    story({
      id: "c",
      title: "Flooding closes roads",
      locations: ["Cork"],
      items: [item({ id: 3, title: "Flooding closes roads", sourceId: 1, locations: ["Cork"] })],
    }),
  ];
  assert.equal(reportElements(stories)[0]?.label, "Cork");
  const built = buildReportSynopsis({
    phrase: "",
    deskLabel: "Weather",
    range: "24h",
    stories,
    sourceName: (id) => names[id] ?? "source",
  });
  assert.match(built.synopsis, /^This report introduces 1 element/);
  assert.match(built.synopsis, /Cork\./);
});

test("a rewrite that adds a CVE is rejected", () => {
  const evidence = "This report introduces CVE-2024-3094 from The Hacker News on 2023-11-14.";
  assert.equal(synopsisKeepsEvidence(`${evidence} Also see CVE-1999-0001.`, evidence), false);
  assert.equal(synopsisKeepsEvidence(evidence, evidence), true);
  assert.equal(synopsisKeepsEvidence("short", evidence), false);
});

test("markdown download includes the synopsis and the story", () => {
  const text = reportMarkdown({
    title: "xz",
    synopsis: "This report introduces CVE-2024-3094.",
    stories: [
      {
        id: "a",
        title: "Worm uses CVE-2024-3094",
        summary: "A backdoor in xz.",
        url: "https://example.com/xz",
        latestAt: 1_700_000_000_000,
        topics: [],
        locations: [],
        sources: [{ name: "The Hacker News", color: "#000" }],
        items: [],
        body: [],
        cves: ["CVE-2024-3094"],
        links: [],
      },
    ],
  });
  assert.match(text, /^# xz/);
  assert.match(text, /## Synopsis/);
  assert.match(text, /CVE-2024-3094/);
  assert.match(text, /### Worm uses CVE-2024-3094/);
  assert.match(text, /https:\/\/example.com\/xz/);
});

test("the palette command keeps the keywords", () => {
  assert.equal(reportPhraseFromCommand("make me a report of iran strikes"), "iran strikes");
  assert.equal(reportPhraseFromCommand("Report of   cve:2024-3094"), "cve:2024-3094");
  assert.equal(reportPhraseFromCommand("make me a report of"), "");
  assert.equal(reportPhraseFromCommand("iran strikes"), null);
});
