import assert from "node:assert/strict";
import { test } from "node:test";
import { articleOpenItem, isWrapperArticleUrl } from "../article-open";
import type { Story } from "../cluster";
import type { Item } from "../types";

function item(id: number, url: string): Item {
  return {
    id,
    sourceId: id,
    externalId: String(id),
    title: "Story",
    summary: null,
    url,
    author: null,
    publishedAt: id,
    tags: [],
    topics: [],
    locations: [],
    fetchedAt: 1,
  };
}

test("Google News article links are wrappers", () => {
  assert.equal(isWrapperArticleUrl("https://news.google.com/rss/articles/abc"), true);
  assert.equal(isWrapperArticleUrl("https://www.reuters.com/world/story"), false);
});

test("overlay opens the publisher copy when the newest item is Google News", () => {
  const story = {
    items: [
      item(1, "https://news.google.com/rss/articles/abc"),
      item(2, "https://bsky.app/profile/reuters.com/post/abc"),
      item(3, "https://www.reuters.com/world/story"),
    ],
  } as Story;
  assert.equal(articleOpenItem(story)?.id, 3);
});
