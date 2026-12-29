import type { Story } from "./cluster";
import type { Item } from "./types";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function articleUrlRank(url: string) {
  const host = hostOf(url);
  if (!host) return 0;
  if (host === "news.google.com" || host.endsWith(".news.google.com")) return 0;
  if (host === "bsky.app" || host.endsWith(".bsky.app")) return 1;
  if (host === "x.com" || host === "twitter.com" || host.endsWith(".twitter.com")) return 1;
  return 2;
}

/** Google News RSS links land on an interstitial, not the publisher page. */
export function isWrapperArticleUrl(url: string) {
  return articleUrlRank(url) === 0;
}

/** Prefer a publisher page over a Google News or social copy of the same story. */
export function articleOpenItem(story: Story): Item | undefined {
  return [...story.items].sort((a, b) => {
    const rank = articleUrlRank(b.url) - articleUrlRank(a.url);
    if (rank) return rank;
    const extract = (b.extractText?.length ?? 0) - (a.extractText?.length ?? 0);
    if (extract) return extract;
    return (b.summary?.length ?? 0) - (a.summary?.length ?? 0);
  })[0];
}
