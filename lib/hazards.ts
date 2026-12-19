/** Open natural event from NASA EONET (storms, wildfires, volcanoes, floods…). */
export type NaturalEvent = {
  id: string;
  title: string;
  category: string;
  lat: number | null;
  lng: number | null;
  time: number;
  url: string;
  magnitude: string | null;
};

/** Country-level internet disruption from IODA (Georgia Tech). */
export type OutageRow = {
  code: string;
  country: string;
  score: number;
  events: number;
  signals: string[];
  url: string;
};

export const EONET_EVENTS =
  "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=10&limit=80";
export const IODA_SUMMARY = "https://api.ioda.inetintel.cc.gatech.edu/v2/outages/summary";

const SKIP_EONET = new Set(["seaLakeIce", "snow", "waterColor", "manmade"]);

type EonetGeometry = { date?: string; type?: string; coordinates?: unknown; magnitudeValue?: number; magnitudeUnit?: string };

function eonetPoint(geometry: EonetGeometry | undefined) {
  if (!geometry?.coordinates) return null;
  if (geometry.type === "Point" && Array.isArray(geometry.coordinates)) {
    const [lng, lat] = geometry.coordinates as number[];
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  }
  const ring = (geometry.coordinates as number[][][])?.[0];
  if (!Array.isArray(ring) || !ring.length) return null;
  const lat = ring.reduce((sum, p) => sum + p[1], 0) / ring.length;
  const lng = ring.reduce((sum, p) => sum + p[0], 0) / ring.length;
  return { lat, lng };
}

export function parseEonet(body: unknown): NaturalEvent[] {
  const events = (body as { events?: unknown })?.events;
  if (!Array.isArray(events)) return [];
  const out: NaturalEvent[] = [];
  for (const raw of events as Record<string, unknown>[]) {
    const categories = (raw.categories as { id?: string; title?: string }[] | undefined) ?? [];
    const category = categories[0];
    if (!category?.id || SKIP_EONET.has(category.id)) continue;
    const geometry = ((raw.geometry as EonetGeometry[] | undefined) ?? []).at(-1);
    const point = eonetPoint(geometry);
    const sources = (raw.sources as { url?: string }[] | undefined) ?? [];
    out.push({
      id: String(raw.id ?? raw.title),
      title: String(raw.title ?? "Natural event"),
      category: category.title ?? category.id,
      lat: point?.lat ?? null,
      lng: point?.lng ?? null,
      time: Date.parse(geometry?.date ?? "") || Date.now(),
      url: sources[0]?.url || String(raw.link ?? "https://eonet.gsfc.nasa.gov"),
      magnitude:
        geometry?.magnitudeValue != null ? `${geometry.magnitudeValue} ${geometry.magnitudeUnit ?? ""}`.trim() : null,
    });
  }
  return out.sort((a, b) => b.time - a.time);
}

const IODA_SIGNAL: Record<string, string> = {
  bgp: "BGP routes",
  "ping-slash24": "active probing",
  gtr: "Google traffic",
  "merit-nt": "darknet telescope",
};

export function parseIodaSummary(body: unknown, limit = 10): OutageRow[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  const out: OutageRow[] = [];
  for (const row of data as Record<string, unknown>[]) {
    const entity = row.entity as { code?: string; name?: string } | undefined;
    const scores = (row.scores as Record<string, number> | undefined) ?? {};
    if (!entity?.code || !entity.name) continue;
    const signals = [
      ...new Set(
        Object.keys(scores)
          .filter((key) => key !== "overall")
          .map((key) => IODA_SIGNAL[key.split(".")[0]] ?? key.split(".")[0]),
      ),
    ];
    out.push({
      code: entity.code,
      country: entity.name,
      score: Number(scores.overall ?? 0),
      events: Number(row.event_cnt ?? 0),
      signals,
      url: `https://ioda.inetintel.cc.gatech.edu/country/${entity.code}`,
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
