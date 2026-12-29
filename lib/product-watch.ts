import { displaySummary } from "./card-summary";
import { clusterItems, type Story } from "./cluster";
import { independentSourceCount } from "./syndication";
import type { Item } from "./types";

export const MAX_PRODUCTS = 40;
export const MAX_PRODUCT_NAME = 80;

export function normalizeProductName(raw: string) {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_PRODUCT_NAME);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-phrase match so "Go" does not hit "going", and "SharePoint" hits as a word. */
export function textMentionsProduct(text: string, name: string) {
  const needle = normalizeProductName(name);
  if (needle.length < 2 || !text) return false;
  const re = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRegExp(needle)}(?:$|[^\\p{L}\\p{N}])`, "iu");
  return re.test(text);
}

export function itemProductScore(item: Pick<Item, "title" | "summary" | "extractText">, name: string) {
  if (textMentionsProduct(item.title, name)) return 3;
  if (textMentionsProduct(item.summary ?? "", name)) return 2;
  if (textMentionsProduct(item.extractText ?? "", name)) return 1;
  return 0;
}

export function itemMentionsProduct(item: Pick<Item, "title" | "summary" | "extractText">, name: string) {
  return itemProductScore(item, name) > 0;
}

export type ProductWatchRow = {
  name: string;
  story: Story;
  synopsis: string;
  storyCount: number;
  origins: number;
};

function storyScore(story: Story, name: string) {
  return Math.max(0, ...story.items.map((item) => itemProductScore(item, name)));
}

/** Title hits first, then summary, then extract; newer copy breaks a tie. */
function rankProductItems(items: Item[], name: string) {
  return [...items].sort((a, b) => {
    const score = itemProductScore(b, name) - itemProductScore(a, name);
    if (score) return score;
    return (b.publishedAt ?? 0) - (a.publishedAt ?? 0);
  });
}

function synopsisFor(story: Story, storyCount: number) {
  const dek = displaySummary(story.title, story.summary);
  const lead = dek || story.title;
  if (storyCount <= 1) return lead;
  return `${lead} ${storyCount} stories in this range.`;
}

/** Cluster matching items, pick the strongest story, hide products with no coverage. */
export function productWatchRows(products: { name: string }[], items: Item[]): ProductWatchRow[] {
  const rows: ProductWatchRow[] = [];
  for (const product of products) {
    const name = normalizeProductName(product.name);
    if (!name) continue;
    const hits = items.filter((item) => itemMentionsProduct(item, name));
    if (!hits.length) continue;
    const stories = clusterItems(hits).sort((a, b) => {
      const score = storyScore(b, name) - storyScore(a, name);
      if (score) return score;
      const origins = independentSourceCount(b.items) - independentSourceCount(a.items);
      if (origins) return origins;
      return b.latestAt - a.latestAt;
    });
    const picked = stories[0];
    if (!picked) continue;
    const rankedItems = rankProductItems(picked.items, name);
    const lead = rankedItems[0];
    const story = lead
      ? { ...picked, items: rankedItems, title: lead.title, summary: lead.summary, url: lead.url }
      : picked;
    rows.push({
      name,
      story,
      synopsis: synopsisFor(story, stories.length),
      storyCount: stories.length,
      origins: independentSourceCount(story.items),
    });
  }
  return rows;
}
