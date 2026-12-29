export type Platform = "bluesky" | "rss" | "web";
export type SourceKind = "account" | "feed" | "site";
export type OriginReason = "self" | "follow" | "mention" | "link" | "intel" | "explore" | "gdelt" | "acled";

export type SeedUser = {
  id: number;
  handle: string;
  platform: Platform;
  did: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  description: string | null;
  profileUrl: string;
  lastScrapedAt: number | null;
  createdAt: number;
};

export type Source = {
  id: number;
  key: string;
  name: string;
  handle: string | null;
  url: string;
  feedUrl: string | null;
  platform: Platform;
  kind: SourceKind;
  description: string | null;
  avatarUrl: string | null;
  color: string;
  enabled: boolean;
  lastFetchedAt: number | null;
  createdAt: number;
  /** Max age of items to keep; null uses the board default from Options. */
  retentionDays: number | null;
  origins: { reason: OriginReason; weight: number; seedHandle: string }[];
  health?: SourceHealth;
  /** Folder such as an OPML category; null derives from the intel pack (`lib/source-types.ts`). */
  category?: string | null;
  /** Resolved `SourceType` (stored or derived). */
  sourceType?: string | null;
};

export type SourceFetchStatus = "ok" | "not_modified" | "error";

export type SourceHealth = {
  status: SourceFetchStatus | null;
  error: string | null;
  failCount: number;
  /** Scheduler's next due time (unix ms). */
  nextFetchAt: number | null;
  /** New items from the last successful fetch. */
  lastAdded: number | null;
};

export type EntityKind = "person" | "org" | "place" | "vendor" | "cve" | "ioc";

export type ItemEntity = {
  kind: EntityKind;
  key: string;
  label: string;
  /** Role for people, org kind and country for orgs (stored as JSON in `entities.extra`). */
  extra?: Record<string, string>;
};

export type Item = {
  id: number;
  sourceId: number;
  externalId: string;
  title: string;
  summary: string | null;
  url: string;
  author: string | null;
  publishedAt: number | null;
  tags: string[];
  topics: string[];
  locations: string[];
  fetchedAt: number;
  /** Truncated page extract for board search; full copy stays in `extracts`. */
  extractText?: string | null;
  extractAt?: number | null;
  iocs?: string[];
  entities?: ItemEntity[];
  /** User reclassified this item; the classifier leaves its topics alone. */
  topicsLocked?: boolean;
};

export type Watchlist = {
  id: number;
  name: string;
  query: string;
  notifyUrl: string | null;
  desk: string | null;
  createdAt: number;
  lastHitAt: number | null;
  lastAckAt: number | null;
  hitCount: number;
  newHits: number;
};

export type DiscoveredSource = {
  key: string;
  name: string;
  handle: string | null;
  url: string;
  feedUrl: string | null;
  platform: Platform;
  kind: SourceKind;
  description: string | null;
  avatarUrl: string | null;
  reason: OriginReason;
  weight: number;
  sample?: string;
};

export type ScrapedItem = {
  externalId: string;
  title: string;
  summary: string | null;
  url: string;
  author: string | null;
  publishedAt: number | null;
  tags: string[];
  topics: string[];
  locations: string[];
};

export type ScrapeResult = {
  user: {
    handle: string;
    platform: Platform;
    did: string | null;
    displayName: string | null;
    avatarUrl: string | null;
    description: string | null;
    profileUrl: string;
  };
  sources: DiscoveredSource[];
  items: ScrapedItem[];
};

export type SourceHint = {
  host: string;
  url: string;
  count: number;
  sample: string;
  feedUrl: string | null;
};

import type { KevEntry } from "./kev";

export type CacheStats = {
  entries: number;
  bytes: number;
};

export type RefreshBatchSummary = {
  ok: number;
  failed: number;
  errors: string[];
};

export type MonitorState = {
  users: SeedUser[];
  sources: Source[];
  items: Item[];
  hints: SourceHint[];
  kev: KevEntry[];
  cache: CacheStats;
  watches: Watchlist[];
  gdeltRefresh?: RefreshBatchSummary;
  refreshWarnings?: RefreshBatchSummary;
};

export type TimeRange = "1h" | "6h" | "24h" | "7d" | "all";
export const BUILTIN_DESKS = [
  "home",
  "brief",
  "scan",
  "pulse",
  "weather",
  "people",
  "documents",
  "reports",
  "advisories",
  "patch",
  "feeds",
  "sources",
  "newspaper",
  "products",
] as const;

export type BuiltinDesk = (typeof BUILTIN_DESKS)[number];
export type Desk = BuiltinDesk | `c-${string}`;
export type ConsumeMode = Desk;

export function isBuiltinDesk(id: string): id is BuiltinDesk {
  return (BUILTIN_DESKS as readonly string[]).includes(id);
}

export function isDeskId(id: string): id is Desk {
  return isBuiltinDesk(id) || id.startsWith("c-");
}
