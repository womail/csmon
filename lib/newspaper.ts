import { displaySummary } from "./card-summary";
import type { Story } from "./cluster";
import { coordsForPlace } from "./geo";
import { placesInText } from "./place-rules";
import { independentSourceCount } from "./syndication";

export const NEWSPAPER_PAGE = 13;
export const NEWSPAPER_WORLD_CALLOUTS = 5;

const HOT_TOPICS = new Set(["war", "conflict", "unrest", "disaster", "nuclear", "defense"]);
const WIDE_PLACES = new Set(["US", "UK", "EU", "Caribbean", "Pacific", "Arctic"]);

const DISPLAY_PLACE: Record<string, string> = {
  Hormuz: "Strait of Hormuz",
  Malacca: "Strait of Malacca",
  Suez: "Suez Canal",
  Panama: "Panama Canal",
};

/** Copy names that the stored place list folds into a wider region. */
const COPY_PLACES: { name: string; lat: number; lng: number; re: RegExp }[] = [
  { name: "Cuba", lat: 21.52, lng: -78.8, re: /(?<![\p{L}\p{N}_])(?:cuba|cuban|havana)(?![\p{L}\p{N}_])/iu },
  { name: "Cameroon", lat: 5.7, lng: 12.7, re: /(?<![\p{L}\p{N}_])(?:cameroon|yaound[eé])(?![\p{L}\p{N}_])/iu },
  { name: "Finland", lat: 64.0, lng: 26.0, re: /(?<![\p{L}\p{N}_])(?:finland|finnish|helsinki)(?![\p{L}\p{N}_])/iu },
  { name: "South Africa", lat: -29.0, lng: 24.0, re: /(?<![\p{L}\p{N}_])south africa(?![\p{L}\p{N}_])/iu },
  { name: "Malaysia", lat: 3.14, lng: 101.7, re: /(?<![\p{L}\p{N}_])(?:malaysia|malaysian|kuala lumpur)(?![\p{L}\p{N}_])/iu },
  { name: "Antigua", lat: 17.07, lng: -61.8, re: /(?<![\p{L}\p{N}_])antigua(?![\p{L}\p{N}_])/iu },
  { name: "Nigeria", lat: 9.1, lng: 7.5, re: /(?<![\p{L}\p{N}_])(?:nigeria|nigerian|abuja)(?![\p{L}\p{N}_])/iu },
];

export type NewspaperPlace = {
  name: string;
  lat: number;
  lng: number;
};

export type NewspaperCallout = {
  story: Story;
  place: string;
  lat: number;
  lng: number;
  headline: string;
  hot: boolean;
};

/** Most independent origins first, then newest. */
export function rankNewspaperStories(stories: Story[]) {
  return [...stories].sort((a, b) => {
    const origins = independentSourceCount(b.items) - independentSourceCount(a.items);
    if (origins) return origins;
    return b.latestAt - a.latestAt;
  });
}

export function newspaperHeadline(title: string) {
  const clean = title
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\b[\w.-]+\.[a-z]{2,}\/\S+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= 44) return clean;
  const slice = clean.slice(0, 44);
  const space = slice.lastIndexOf(" ");
  return `${(space > 22 ? slice.slice(0, space) : slice).trim()}…`;
}

export function newspaperTeaser(story: Story) {
  return {
    title: story.title,
    dek: displaySummary(story.title, story.summary) ?? story.summary?.replace(/\s+/g, " ").trim().slice(0, 220) ?? "",
    origins: independentSourceCount(story.items),
    latestAt: story.latestAt,
  };
}

function displayPlace(name: string) {
  return DISPLAY_PLACE[name] ?? name;
}

function copyPlace(text: string): NewspaperPlace | null {
  for (const place of COPY_PLACES) {
    if (place.re.test(text)) return { name: place.name, lat: place.lat, lng: place.lng };
  }
  return null;
}

function namedPlace(name: string): NewspaperPlace | null {
  const point = coordsForPlace(name);
  if (!point) return null;
  return { name: displayPlace(name), lat: point.lat, lng: point.lng };
}

function pickPlace(names: string[]): NewspaperPlace | null {
  const resolved = names.map(namedPlace).filter((place): place is NewspaperPlace => Boolean(place));
  return resolved.find((place) => !WIDE_PLACES.has(place.name)) ?? resolved[0] ?? null;
}

/** Place a story on the world graphic: copy first, then stored locations. */
export function newspaperStoryPlace(story: Story): NewspaperPlace | null {
  const titlePlace = copyPlace(story.title) ?? pickPlace(placesInText(story.title));
  if (titlePlace) return titlePlace;
  const stored = pickPlace(story.locations);
  if (stored) return stored;
  const summary = story.summary ?? "";
  return copyPlace(summary) ?? pickPlace(placesInText(summary));
}

function storyIsHot(story: Story) {
  return story.topics.some((topic) => HOT_TOPICS.has(topic));
}

/** Ranked stories with a mappable place, one callout per place. */
export function newspaperWorldCallouts(stories: Story[], limit = NEWSPAPER_WORLD_CALLOUTS): NewspaperCallout[] {
  const seen = new Set<string>();
  const callouts: NewspaperCallout[] = [];
  for (const story of rankNewspaperStories(stories)) {
    const place = newspaperStoryPlace(story);
    if (!place) continue;
    const key = place.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    callouts.push({
      story,
      place: place.name,
      lat: place.lat,
      lng: place.lng,
      headline: newspaperHeadline(story.title),
      hot: storyIsHot(story),
    });
    if (callouts.length >= limit) break;
  }
  return callouts;
}
