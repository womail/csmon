"use client";

import { useEffect, useState } from "react";
import type { ArticleRead } from "@/lib/article";
import { articleOpenItem } from "@/lib/article-open";
import type { Story } from "@/lib/cluster";

async function loadArticle(url: string) {
  const res = await fetch(`/api/read?url=${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error("Could not read article");
  return (await res.json()) as ArticleRead;
}

export function ArticleOverlay({
  story,
  onClose,
  onReadInPlace,
}: {
  story: Story;
  onClose: () => void;
  onReadInPlace: () => void;
}) {
  const picked = articleOpenItem(story);
  const item = picked ? { ...picked, url: picked.url.trim() } : undefined;
  const [article, setArticle] = useState<ArticleRead | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!item?.url) return;
    let cancelled = false;
    void loadArticle(item.url)
      .then((next) => {
        if (!cancelled) setArticle(next);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not read article");
      });
    return () => {
      cancelled = true;
    };
  }, [item?.url]);

  if (!item) return null;

  const images = article?.images ?? [];
  const stored = item.extractText?.replace(/\s+\n/g, "\n").trim();
  const paragraphs = article?.paragraphs?.length
    ? article.paragraphs
    : stored
      ? stored.split(/\n+/).map((line) => line.trim()).filter(Boolean)
      : [story.summary || "The page extract is not available yet."];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#1c1712]/55 p-4">
      <article
        className="relative my-6 w-full max-w-2xl border border-[#c4b49a] bg-[#fffdf8] p-6 text-[#1c1712] shadow-xl"
        style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
      >
        <button
          type="button"
          className="absolute top-3 right-3 cursor-pointer rounded px-2 py-1 text-[20px] leading-none text-[#5c5146] hover:bg-[#f7f1e3]"
          onClick={onClose}
          aria-label="Close article"
        >
          ×
        </button>
        <p className="pr-8 text-[11px] tracking-[0.08em] text-[#6b5e50] uppercase">{article?.site ?? "Article"}</p>
        <h1 className="mt-1 pr-8 text-[24px] leading-snug font-bold text-[#1c1712]">
          {article?.title || story.title}
        </h1>
        {images[0] ? (
          <img
            src={`/api/image?url=${encodeURIComponent(images[0])}`}
            alt=""
            className="mt-4 max-h-40 w-full object-contain"
          />
        ) : null}
        {error && !article ? (
          <p className="mt-4 text-[13px] text-[#5c5146]">
            The live page could not be loaded. Showing the stored copy.
          </p>
        ) : null}
        <div className="mt-4 space-y-3">
          {paragraphs.map((paragraph, index) => (
            <p key={`${index}:${paragraph.slice(0, 48)}`} className="text-[15px] leading-relaxed text-[#2a241e]">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-4">
          <button
            type="button"
            className="cursor-pointer text-[13px] font-medium text-[#1c1712] underline"
            onClick={onReadInPlace}
          >
            Read in place
          </button>
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="cursor-pointer text-[13px] font-medium text-[#1c1712] underline"
          >
            Original source
          </a>
        </div>
      </article>
    </div>
  );
}
