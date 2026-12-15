"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api-client";
import { DESKS, type BoardFilters } from "@/lib/board-state";
import type { Story } from "@/lib/cluster";
import { encodeQueryTree } from "@/lib/query-builder";
import { RECOMMENDED_REPORT_MODEL, REPORT_RANGE_LABEL } from "@/lib/report-brief";
import { createCompiledReport, snapshotStory, type Report } from "@/lib/reports";
import type { Source, TimeRange } from "@/lib/types";

const RANGES: TimeRange[] = ["1h", "6h", "24h", "7d", "all"];

function scopeBits(filters: BoardFilters) {
  const desk = DESKS.find((row) => row.id === filters.desk)?.label ?? filters.desk;
  const bits = [desk];
  if (filters.place) bits.push(filters.place);
  if (filters.topic) bits.push(filters.topic);
  for (const topic of filters.topics) bits.push(topic);
  if (filters.org) bits.push(filters.org);
  if (filters.vendor) bits.push(filters.vendor);
  if (filters.person) bits.push(filters.person);
  for (const cve of filters.cve) bits.push(cve);
  return bits.join(" · ");
}

export function ReportComposer({
  scope,
  phrase,
  requestNonce,
  sources,
  reports,
  onCreated,
}: {
  scope: BoardFilters;
  phrase: string;
  requestNonce: number;
  sources: Source[];
  reports: Report[];
  onCreated: (rows: Report[], id: string) => void;
}) {
  const [keywords, setKeywords] = useState(phrase);
  const [range, setRange] = useState<TimeRange>(scope.range);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!requestNonce) return;
    setKeywords(phrase);
    setRange(scope.range);
    setNote("");
  }, [phrase, requestNonce, scope.range]);

  async function make() {
    setBusy(true);
    setNote("");
    try {
      const res = await apiFetch("/api/reports/compose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phrase: keywords.trim(),
          range,
          filters: {
            desk: scope.desk,
            topic: scope.topic,
            topics: scope.topics,
            place: scope.place,
            tags: scope.tags,
            nest: scope.nest,
            vendor: scope.vendor,
            person: scope.person,
            org: scope.org,
            cat: scope.cat,
            not: scope.not,
            cve: scope.cve,
            fam: scope.fam,
            stype: scope.stype,
            layer: scope.layer,
            ransomware: scope.ransomware,
            qb: encodeQueryTree(scope.qb),
          },
        }),
      });
      const data = (await res.json()) as {
        title?: string;
        synopsis?: string;
        model?: string | null;
        stories?: Story[];
        error?: string;
      };
      if (!res.ok) {
        setNote(data.error || "Could not make the report");
        return;
      }
      const stories = data.stories ?? [];
      if (!stories.length) {
        setNote("No stories in that time range match these keywords and the filters on screen.");
        return;
      }
      const byId = new Map(sources.map((source) => [source.id, source]));
      const snaps = stories.map((story) => snapshotStory(story, byId));
      const made = createCompiledReport(data.title || keywords || "Report", snaps, data.synopsis || "", reports);
      if (!made) {
        setNote("Could not save the report.");
        return;
      }
      onCreated(made.rows, made.report.id);
      setNote(
        data.model
          ? `Saved. Synopsis rephrased by ${data.model}.`
          : "Saved. Synopsis written from the stories in the report.",
      );
    } catch {
      setNote("Could not make the report");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="space-y-2 rounded-md border border-slate-200 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        void make();
      }}
    >
      <div className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Make me a report of</div>
      <p className="text-[12px] text-slate-600">
        Keywords, plus the desk and chips already on screen ({scopeBits(scope)}). The synopsis introduces the
        elements that land in the report.
      </p>
      <div className="flex flex-wrap gap-2">
        <Input
          className="h-8 min-w-[16rem] flex-1 text-[13px]"
          value={keywords}
          placeholder="iran strikes, cve:2024-3094, place:Ukraine"
          onChange={(event) => setKeywords(event.target.value)}
        />
        <label className="flex items-center gap-1 text-[12px] text-slate-600">
          Time range
          <select
            className="h-8 rounded-md border border-slate-200 bg-white px-2 text-[12px]"
            value={range}
            onChange={(event) => setRange(event.target.value as TimeRange)}
          >
            {RANGES.map((id) => (
              <option key={id} value={id}>
                {REPORT_RANGE_LABEL[id]}
              </option>
            ))}
          </select>
        </label>
        <Button size="xs" type="submit" disabled={busy}>
          {busy ? "Making…" : "Make report"}
        </Button>
      </div>
      <p className="text-[11px] text-slate-500">
        Optional local model: {RECOMMENDED_REPORT_MODEL} (`CSMON_REPORT_MODEL` on Ollama at 127.0.0.1). The report
        is saved without it. Story text stays on this machine.
      </p>
      {note ? <p className="text-[12px] text-slate-700">{note}</p> : null}
    </form>
  );
}
