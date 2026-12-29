import assert from "node:assert/strict";
import { test } from "node:test";
import {
  itemMentionsProduct,
  normalizeProductName,
  productWatchRows,
  textMentionsProduct,
} from "../product-watch";
import type { Item } from "../types";

function item(partial: Partial<Item> & { id: number; title: string }): Item {
  return {
    sourceId: 1,
    externalId: String(partial.id),
    summary: null,
    url: `https://example.com/${partial.id}`,
    author: null,
    publishedAt: 1000 + partial.id,
    tags: [],
    topics: [],
    locations: [],
    fetchedAt: 1,
    ...partial,
  };
}

test("normalizeProductName trims and caps length", () => {
  assert.equal(normalizeProductName("  SharePoint   Online  "), "SharePoint Online");
});

test("product match is a whole phrase", () => {
  assert.equal(textMentionsProduct("Patch SharePoint this week", "SharePoint"), true);
  assert.equal(textMentionsProduct("ongoing outage", "Go"), false);
  assert.equal(textMentionsProduct("OpenSSL advisory", "openssl"), true);
});

test("extract-only mentions still match", () => {
  assert.equal(
    itemMentionsProduct(
      item({ id: 1, title: "Vendor advisory", summary: "See the notes.", extractText: "Affects Ivanti Connect Secure." }),
      "Ivanti Connect Secure",
    ),
    true,
  );
});

test("products with no coverage stay off the list", () => {
  const rows = productWatchRows(
    [{ name: "SharePoint" }, { name: "NoSuchProductXYZ" }],
    [item({ id: 1, title: "CISA warns on SharePoint", summary: "Admins should patch SharePoint servers." })],
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.name, "SharePoint");
  assert.match(rows[0]?.synopsis ?? "", /SharePoint|patch/i);
});

test("title hits beat extract-only hits when choosing the article", () => {
  const rows = productWatchRows(
    [{ name: "OpenSSL" }],
    [
      item({
        id: 1,
        title: "Weekly roundup",
        summary: "Other news.",
        extractText: "Also mentions OpenSSL in passing.",
        publishedAt: 5000,
      }),
      item({
        id: 2,
        title: "OpenSSL fixes a critical bug",
        summary: "OpenSSL released a patch.",
        publishedAt: 1000,
      }),
    ],
  );
  assert.equal(rows[0]?.story.items[0]?.id, 2);
});

test("within a clustered story the title hit opens first", () => {
  const rows = productWatchRows(
    [{ name: "OpenSSL" }],
    [
      item({
        id: 1,
        title: "Critical bug advisory roundup for operators",
        summary: "Weekly notes.",
        extractText: "Also mentions OpenSSL in passing.",
        publishedAt: 9000,
      }),
      item({
        id: 2,
        title: "OpenSSL critical bug advisory roundup for administrators",
        summary: "OpenSSL released a patch.",
        publishedAt: 1000,
      }),
    ],
  );
  assert.equal(rows[0]?.story.items.length, 2);
  assert.equal(rows[0]?.story.items[0]?.id, 2);
});
