"use client";

import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { NewspaperWorld } from "@/components/monitor/newspaper-world";
import type { Story } from "@/lib/cluster";
import { NEWSPAPER_PAGE, newspaperTeaser, rankNewspaperStories } from "@/lib/newspaper";
import { independentSourceCount } from "@/lib/syndication";
import { groupByFamily, topicFamily, familyOfTopic } from "@/lib/topic-families";

function editionDate(ts: number) {
  const date = ts ? new Date(ts) : new Date();
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function when(ts: number) {
  if (!ts) return "";
  return new Date(ts).toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

export function NewspaperDesk({
  stories,
  limit,
  topics,
  topic,
  onTopic,
  onOpen,
  onMore,
}: {
  stories: Story[];
  limit: number;
  topics: [string, number][];
  topic: string | null;
  onTopic: (topic: string | null) => void;
  onOpen: (story: Story) => void;
  onMore: () => void;
}) {
  const ranked = rankNewspaperStories(stories);
  const shown = ranked.slice(0, limit);
  const lead = shown[0] ?? null;
  const rest = shown.slice(1);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const groups = groupByFamily(topics.map(([name]) => name));
  const counts = new Map(topics);

  useEffect(() => {
    if (!topicsOpen) return;
    function onPointer(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setTopicsOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setTopicsOpen(false);
    }
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [topicsOpen]);

  const topicMenu = (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        className="flex cursor-pointer items-center gap-1.5 text-[10px] tracking-[0.14em] text-[#5c5146] uppercase"
        aria-expanded={topicsOpen}
        aria-controls="newspaper-topics"
        aria-label="Topics"
        onClick={() => setTopicsOpen((open) => !open)}
      >
        <Menu className="size-4" aria-hidden />
        {topic ? topic : "Topics"}
      </button>
      {topicsOpen ? (
        <div
          id="newspaper-topics"
          className="absolute top-7 left-0 z-20 max-h-80 w-56 overflow-y-auto border border-[#c4b49a] bg-[#fffdf8] py-2 shadow-[0_8px_24px_rgba(28,23,18,0.12)]"
        >
          <p className="px-3 pb-1 text-[10px] tracking-[0.12em] text-[#6b5e50] uppercase">Topics</p>
          <button
            type="button"
            className={`block w-full cursor-pointer px-3 py-1 text-left text-[13px] ${
              topic ? "text-[#3b332c] hover:bg-[#f7f1e3]" : "bg-[#f7f1e3] font-medium text-[#1c1712]"
            }`}
            onClick={() => {
              onTopic(null);
              setTopicsOpen(false);
            }}
          >
            All topics
          </button>
          {groups.map(({ family, topics: names }) => (
            <div key={family.id} className="mt-1">
              <p className="px-3 py-0.5 text-[10px] tracking-[0.1em] text-[#6b5e50] uppercase">{family.label}</p>
              {names.map((name) => {
                const active = topic === name;
                return (
                  <button
                    key={name}
                    type="button"
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-1 text-left text-[13px] ${
                      active ? "bg-[#f7f1e3] font-medium text-[#1c1712]" : "text-[#3b332c] hover:bg-[#f7f1e3]"
                    }`}
                    onClick={() => {
                      onTopic(active ? null : name);
                      setTopicsOpen(false);
                    }}
                  >
                    <span className="flex items-center gap-1.5">
                      <span
                        className="inline-block size-1.5 rounded-full"
                        style={{ background: `var(${topicFamily(familyOfTopic(name)).tone})` }}
                        aria-hidden
                      />
                      {name}
                    </span>
                    <span className="text-[11px] text-[#6b5e50]">{counts.get(name) ?? 0}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );

  if (!lead) {
    return (
      <div className="px-3 py-4 sm:px-5">
        <article
          className="mx-auto max-w-6xl border border-[#c4b49a] bg-[#f7f1e3] px-4 py-5 text-[#1c1712] sm:px-7"
          style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
        >
          {topicMenu}
          <div className="px-2 py-12 text-center">
            <p className="text-[14px] font-medium text-[#1c1712]">
              {topic ? `No ${topic} stories in this range` : "No stories in this range"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-[13px] text-[#5c5146]">
              Widen the time range, pick another topic, or turn layers on.
            </p>
          </div>
        </article>
      </div>
    );
  }

  const leadDek = newspaperTeaser(lead);
  const dateLabel = editionDate(lead.latestAt);

  return (
    <div className="px-3 py-4 sm:px-5">
      <article
        className="mx-auto max-w-6xl border border-[#c4b49a] bg-[#f7f1e3] px-4 py-5 text-[#1c1712] shadow-[0_1px_0_#fffdf8_inset] sm:px-7"
        style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
      >
        <header className="border-b-4 border-double border-[#1c1712] pb-3">
          <div className="flex items-end justify-between gap-3 text-[10px] tracking-[0.14em] text-[#5c5146] uppercase">
            {topicMenu}
            <p>{shown.length} stories</p>
          </div>
          <h1 className="mt-1 text-center text-[34px] leading-none font-bold tracking-[0.18em] text-[#1c1712] sm:text-[44px]">
            NEWSPAPER
          </h1>
          <p className="mt-2 text-center text-[12px] text-[#5c5146]">{dateLabel}</p>
        </header>

        <NewspaperWorld stories={ranked} dateLabel={dateLabel} onOpen={onOpen} />

        <button
          type="button"
          className="mt-4 block w-full cursor-pointer text-left"
          onClick={() => onOpen(lead)}
        >
          <p className="text-[10px] tracking-[0.12em] text-[#6b5e50] uppercase">
            Lead · {leadDek.origins} source{leadDek.origins === 1 ? "" : "s"}
            {lead.latestAt ? ` · ${when(lead.latestAt)}` : ""}
          </p>
          <h2 className="mt-1 text-[28px] leading-[1.05] font-bold text-[#1c1712] sm:text-[36px]">{lead.title}</h2>
          {leadDek.dek ? (
            <p className="mt-3 max-w-4xl text-[16px] leading-relaxed text-[#3b332c]">{leadDek.dek}</p>
          ) : null}
        </button>

        <div className="mt-5 grid gap-x-5 gap-y-4 border-t border-[#1c1712] pt-4 md:grid-cols-2 xl:grid-cols-3">
          {rest.map((story) => {
            const teaser = newspaperTeaser(story);
            return (
              <button
                key={story.id}
                type="button"
                className="cursor-pointer border-t border-[#c4b49a] pt-3 text-left md:border-t-0 md:pt-0"
                onClick={() => onOpen(story)}
              >
                <p className="text-[10px] tracking-[0.08em] text-[#6b5e50] uppercase">
                  {independentSourceCount(story.items)} sources
                  {story.latestAt ? ` · ${when(story.latestAt)}` : ""}
                </p>
                <h3 className="mt-1 text-[17px] leading-snug font-bold text-[#1c1712]">{story.title}</h3>
                {teaser.dek ? <p className="mt-1 text-[13px] leading-relaxed text-[#3b332c]">{teaser.dek}</p> : null}
              </button>
            );
          })}
        </div>

        {ranked.length > shown.length ? (
          <button
            type="button"
            className="mt-5 cursor-pointer text-[13px] font-medium text-[#1c1712] underline"
            onClick={onMore}
          >
            Show more ({shown.length} of {ranked.length})
          </button>
        ) : null}
      </article>
    </div>
  );
}

export { NEWSPAPER_PAGE };
