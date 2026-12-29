import * as cheerio from "cheerio";

const SKIP_IMAGE =
  /(?:pixel|tracker|spacer|blank|sprite|logo|icon|avatar|emoji|1x1|badge|button|share|facebook|twitter|gravatar)/i;

function absUrl(href: string, base: string) {
  try {
    return new URL(href, base).toString();
  } catch {
    return "";
  }
}

function imageKey(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url;
  }
}

function usableImage(url: string) {
  if (!/^https?:\/\//i.test(url)) return false;
  if (SKIP_IMAGE.test(url)) return false;
  if (/\.svg(?:$|\?)/i.test(url)) return false;
  try {
    const width = Number(new URL(url).searchParams.get("width") || 0);
    if (width > 0 && width < 200) return false;
  } catch {
    return false;
  }
  return true;
}

/** Collect article image URLs from Open Graph and in-body pictures. */
export function articleImageUrls(html: string, pageUrl: string) {
  const $ = cheerio.load(html);
  const urls: string[] = [];
  const seen = new Set<string>();
  const add = (raw: string | undefined) => {
    if (!raw) return;
    const url = absUrl(raw.trim(), pageUrl);
    const key = imageKey(url);
    if (!usableImage(url) || seen.has(key)) return;
    seen.add(key);
    urls.push(url);
  };
  add($('meta[property="og:image"]').attr("content"));
  add($('meta[name="twitter:image"]').attr("content"));
  $("article img, main img, figure img, [itemprop='articleBody'] img").each((_, el) => {
    const width = Number($(el).attr("width") || 0);
    const height = Number($(el).attr("height") || 0);
    if ((width > 0 && width < 40) || (height > 0 && height < 40)) return;
    add($(el).attr("src") || $(el).attr("data-src"));
  });
  return urls.slice(0, 4);
}
