"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { circlAgreement, circlAgreementLabel, type CirclBrief, type CirclSighting } from "@/lib/circl";
import type { Item, Source } from "@/lib/types";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function httpUrl(value: string | null) {
  if (!value || !/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function sightingLabel(type: string) {
  if (type === "exploited") return "Exploited";
  if (type === "published-proof-of-concept") return "Proof of concept";
  if (type === "patched") return "Patched";
  if (type === "seen") return "Seen";
  return type;
}

function layerFor(url: string, sources: Source[]) {
  const host = hostOf(url);
  if (!host) return null;
  return sources.find((source) => hostOf(source.url) === host || hostOf(source.feedUrl ?? "") === host) ?? null;
}

function circlSourcesOnStory(items: Item[], sources: Source[]) {
  const names: string[] = [];
  for (const item of items) {
    const source = sources.find((row) => row.id === item.sourceId);
    if (!source) continue;
    const fromCircl =
      source.handle?.startsWith("circl-") ||
      /vulnerability\.circl\.lu/i.test(item.url) ||
      /vulnerability\.circl\.lu/i.test(source.feedUrl ?? "");
    if (fromCircl && !names.includes(source.name)) names.push(source.name);
  }
  return names;
}

/** Sightings from CIRCL Vulnerability-Lookup, lined up with CISA KEV and any CIRCL feeder already on the story. */
export function CirclPanel({
  cveKey,
  kevIds,
  sources,
  items,
  onFollow,
  onSource,
  onCve,
}: {
  cveKey: string;
  kevIds: string[];
  sources: Source[];
  items: Item[];
  onFollow: (url: string) => void;
  onSource: (sourceId: number) => void;
  onCve: (cve: string) => void;
}) {
  const [loaded, setLoaded] = useState<{ key: string; entries: CirclBrief[] } | null>(null);
  const entries = loaded?.key === cveKey ? loaded.entries : null;
  const kev = new Set(kevIds.map((id) => id.toUpperCase()));

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/circl?cves=${encodeURIComponent(cveKey)}`)
      .then(async (res) => {
        const data = (await res.json()) as { entries?: CirclBrief[] };
        if (!cancelled) setLoaded({ key: cveKey, entries: res.ok ? (data.entries ?? []) : [] });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ key: cveKey, entries: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [cveKey]);

  if (entries === null) {
    return <p className="mt-3 text-[11px] text-slate-500">Checking CIRCL sightings…</p>;
  }
  if (!entries.length) return null;

  const onStory = circlSourcesOnStory(items, sources);
  const visible = entries.filter((entry) => entry.total > 0 || entry.exploited > 0 || entry.poc > 0 || kev.has(entry.cve));
  if (!visible.length && !onStory.length) return null;

  return (
    <section className="mt-4 rounded-md border border-slate-200 p-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
          CIRCL Vulnerability-Lookup
        </h3>
        <span className="text-[10px] text-slate-400">sightings · same CVE</span>
      </div>
      {onStory.length ? (
        <p className="mt-1.5 text-[11px] text-slate-600">
          On this story from CIRCL: {onStory.join(" · ")}
        </p>
      ) : null}
      {visible.map((entry) => {
        const agreement = circlAgreement(entry.exploited, kev.has(entry.cve));
        return (
          <div key={entry.cve} className="mt-2">
            <p className="text-[11px] text-slate-700">
              <button type="button" className="font-mono text-sky-800 hover:underline" onClick={() => onCve(entry.cve)}>
                {entry.cve}
              </button>
              <span className="ml-1.5 text-slate-500">
                {entry.exploited ? `${entry.exploited} exploited` : "0 exploited"}
                {entry.poc ? ` · ${entry.poc} proof of concept` : ""}
                {entry.total ? ` · ${entry.total} sightings` : ""}
              </span>
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{circlAgreementLabel(agreement)}</p>
            {entry.recent.length ? (
              <ul className="mt-1 space-y-1">
                {entry.recent.map((row) => (
                  <SightingRow
                    key={`${row.type}|${row.source}|${row.created}|${row.note}`}
                    row={row}
                    sources={sources}
                    onFollow={onFollow}
                    onSource={onSource}
                  />
                ))}
              </ul>
            ) : null}
            <button type="button" className="mt-1 text-[10.5px] text-sky-700 hover:underline" onClick={() => onFollow(entry.url)}>
              vulnerability.circl.lu/{entry.cve}
            </button>
          </div>
        );
      })}
      <p className="mt-2 text-[10px] leading-snug text-slate-400">
        Feeder layers (CERT-FR, CERT-Bund, NCSC-NL, Red Hat, Cisco, Siemens, GitHub advisories, OpenSSF
        malicious packages) join a story when they name the same CVE. Load security RSS to subscribe.
      </p>
    </section>
  );
}

function SightingRow({
  row,
  sources,
  onFollow,
  onSource,
}: {
  row: CirclSighting;
  sources: Source[];
  onFollow: (url: string) => void;
  onSource: (sourceId: number) => void;
}) {
  const href = httpUrl(row.source);
  const layer = href ? layerFor(href, sources) : null;
  return (
    <li className="text-[11px] leading-snug text-slate-600">
      <span className="text-slate-500">{sightingLabel(row.type)}</span>
      {row.created ? <span className="text-slate-400"> · {row.created}</span> : null}
      {row.note ? <span> · {row.note}</span> : null}
      {href ? (
        <button type="button" className="ml-1 text-sky-700 hover:underline" onClick={() => onFollow(href)}>
          {hostOf(href)}
        </button>
      ) : row.source ? (
        <span className="ml-1 text-slate-500">{row.source}</span>
      ) : null}
      {layer ? (
        <button type="button" className="ml-1 text-sky-800 hover:underline" onClick={() => onSource(layer.id)}>
          {layer.name}
        </button>
      ) : null}
    </li>
  );
}
