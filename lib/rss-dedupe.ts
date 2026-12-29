import { canonicalUrl } from "./syndication";

export type RssDedupeArticle = {
  id: number;
  feedId: number;
  title: string;
  summary: string;
  url: string;
  publishedAt: number | null;
  copies?: number;
};

function stamp(article: RssDedupeArticle) {
  return article.publishedAt ?? 0;
}

function richer<T extends RssDedupeArticle>(a: T, b: T) {
  const time = stamp(b) - stamp(a);
  if (time !== 0) return time > 0 ? b : a;
  if (b.summary.length !== a.summary.length) return b.summary.length > a.summary.length ? b : a;
  return a.id <= b.id ? a : b;
}

/** Spreading a generic T does not prove the result is still T. */
function withCopies<T extends RssDedupeArticle>(article: T, copies: number): T & { copies: number } {
  return { ...article, copies } as T & { copies: number };
}

/**
 * Drop likely duplicate RSS rows that share a canonical URL
 * (tracking params, www/amp host, trailing slash). Distinct URLs stay,
 * even when the headline is reused by CISA, GDACS, or a daily quiz.
 */
export function dedupeRssArticles<T extends RssDedupeArticle>(articles: T[]): (T & { copies: number })[] {
  const ranked = [...articles].sort((a, b) => stamp(b) - stamp(a) || a.id - b.id);
  const kept: (T & { copies: number })[] = [];
  const byUrl = new Map<string, number>();

  for (const article of ranked) {
    const url = canonicalUrl(article.url);
    const hit = url ? byUrl.get(url) : undefined;
    if (hit != null) {
      const current = kept[hit]!;
      const winner = richer(current, article);
      kept[hit] = withCopies(winner, current.copies + 1);
      continue;
    }
    const index = kept.length;
    kept.push(withCopies(article, article.copies && article.copies > 1 ? article.copies : 1));
    if (url) byUrl.set(url, index);
  }

  return kept;
}

export function rssLastFetchedAt(
  feeds: { id: number; lastFetchedAt?: number | null }[],
  feedIds?: Iterable<number>,
) {
  const allow = feedIds ? new Set(feedIds) : null;
  let latest: number | null = null;
  let missing = 0;
  for (const feed of feeds) {
    if (allow && !allow.has(feed.id)) continue;
    if (feed.lastFetchedAt == null) {
      missing += 1;
      continue;
    }
    if (latest == null || feed.lastFetchedAt > latest) latest = feed.lastFetchedAt;
  }
  return { latest, missing };
}
