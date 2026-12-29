import assert from "node:assert/strict";
import { test } from "node:test";
import { newspaperHeadline, newspaperStoryPlace, newspaperWorldCallouts, rankNewspaperStories } from "../newspaper";
import type { Story } from "../cluster";
import type { Item } from "../types";

function item(id: number, sourceId: number, publishedAt: number): Item {
  return {
    id,
    sourceId,
    externalId: String(id),
    title: `Story ${id}`,
    summary: "A lead sentence about the event.",
    url: `https://example.com/${id}`,
    author: null,
    publishedAt,
    tags: [],
    topics: [],
    locations: [],
    fetchedAt: publishedAt,
  };
}

function story(id: string, items: Item[]): Story {
  return {
    id,
    title: items[0]!.title,
    summary: items[0]!.summary,
    url: items[0]!.url,
    latestAt: Math.max(...items.map((row) => row.publishedAt ?? 0)),
    topics: [],
    locations: [],
    tags: [],
    items,
    sourceIds: [...new Set(items.map((row) => row.sourceId))],
  };
}

test("newspaper ranks more independent sources ahead of a newer single-source story", () => {
  const olderWide = story("wide", [item(1, 1, 100), item(2, 2, 90)]);
  const newerThin = story("thin", [item(3, 3, 200)]);
  const ranked = rankNewspaperStories([newerThin, olderWide]);
  assert.equal(ranked[0]?.id, "wide");
  assert.equal(ranked[1]?.id, "thin");
});

test("newspaper world labels Cuba from copy even when the stored place is Caribbean", () => {
  const cuba = story("cuba", [item(1, 1, 100)]);
  cuba.title = "US strikes on Cuba cut Havana ties";
  cuba.locations = ["Caribbean", "US"];
  const place = newspaperStoryPlace(cuba);
  assert.equal(place?.name, "Cuba");
});

test("newspaper world callouts keep one story per place and skip stories with no place", () => {
  const taiwan = story("taiwan", [item(1, 1, 100), item(2, 2, 90)]);
  taiwan.title = "Trump's Taiwan remarks raise concerns";
  taiwan.locations = ["Taiwan", "US"];
  const cubaA = story("cuba-a", [item(3, 3, 80), item(4, 4, 70)]);
  cubaA.title = "Strikes on Cuba highlight a split";
  cubaA.locations = ["Caribbean"];
  const cubaB = story("cuba-b", [item(5, 5, 60)]);
  cubaB.title = "Satellite images of Cuba naval facility";
  cubaB.locations = ["Caribbean"];
  const nowhere = story("nowhere", [item(6, 6, 50)]);
  nowhere.title = "Markets close mixed";
  const callouts = newspaperWorldCallouts([cubaB, nowhere, taiwan, cubaA]);
  assert.deepEqual(
    callouts.map((row) => row.place),
    ["Taiwan", "Cuba"],
  );
  assert.equal(callouts[1]?.story.id, "cuba-a");
});

test("newspaper headlines drop wire URLs", () => {
  assert.equal(newspaperHeadline("Drone attack kills Indian seafarer reut.rs/3AZbUkA"), "Drone attack kills Indian seafarer");
});
