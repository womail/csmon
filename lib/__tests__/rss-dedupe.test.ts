import assert from "node:assert/strict";
import { test } from "node:test";
import { dedupeRssArticles, rssLastFetchedAt } from "../rss-dedupe";

const hour = 60 * 60 * 1000;
const t0 = Date.UTC(2026, 11, 27, 12, 0, 0);

function row(
  partial: Partial<{
    id: number;
    feedId: number;
    title: string;
    summary: string;
    url: string;
    publishedAt: number | null;
  }> & { id: number },
) {
  return {
    feedId: 1,
    title: "Storm hits the west coast overnight",
    summary: "Winds and rain.",
    url: `https://example.com/story-${partial.id}`,
    publishedAt: t0,
    ...partial,
  };
}

test("same canonical URL keeps one article", () => {
  const kept = dedupeRssArticles([
    row({
      id: 1,
      url: "https://www.example.com/world/storm?utm_source=rss",
      publishedAt: t0,
    }),
    row({
      id: 2,
      feedId: 2,
      url: "https://example.com/world/storm",
      summary: "Longer summary of the same storm story from another feed.",
      publishedAt: t0 + hour,
    }),
  ]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0]?.id, 2);
  assert.equal(kept[0]?.copies, 2);
});

test("BBC tracking params and repeat ingest collapse", () => {
  const kept = dedupeRssArticles([
    row({
      id: 1,
      feedId: 1,
      title: "Who am I? Plus today's other quizzes",
      url: "https://www.bbc.co.uk/sport/football/articles/cm9q88v15x15o?at_medium=RSS&at_campaign=rss",
    }),
    row({
      id: 2,
      feedId: 2,
      title: "Who am I? Plus today's other quizzes",
      url: "https://www.bbc.co.uk/sport/football/articles/cm9q88v15x15o?at_medium=RSS&at_campaign=rss",
    }),
  ]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0]?.copies, 2);
});

test("same headline with different URLs stays as separate articles", () => {
  const kept = dedupeRssArticles([
    row({
      id: 1,
      title: "CISA Adds One Known Exploited Vulnerability to Catalog",
      url: "https://www.cisa.gov/news-events/alerts/2026/12/11/cisa-adds-one-known-exploited-vulnerability-catalog",
      publishedAt: t0,
    }),
    row({
      id: 2,
      title: "CISA Adds One Known Exploited Vulnerability to Catalog",
      url: "https://www.cisa.gov/news-events/alerts/2026/12/07/cisa-adds-one-known-exploited-vulnerability-catalog",
      publishedAt: t0 - 96 * hour,
    }),
    row({
      id: 3,
      title: "Green forest fire notification in Australia",
      url: "http://www.gdacs.org/report.aspx?eventtype=WF&eventid=1034608",
    }),
    row({
      id: 4,
      title: "Green forest fire notification in Australia",
      url: "http://www.gdacs.org/report.aspx?eventtype=WF&eventid=1034607",
    }),
  ]);
  assert.equal(kept.length, 4);
});

test("rssLastFetchedAt uses the newest fetch in view", () => {
  const result = rssLastFetchedAt(
    [
      { id: 1, lastFetchedAt: t0 },
      { id: 2, lastFetchedAt: t0 + hour },
      { id: 3, lastFetchedAt: null },
    ],
    [1, 2, 3],
  );
  assert.equal(result.latest, t0 + hour);
  assert.equal(result.missing, 1);
});
