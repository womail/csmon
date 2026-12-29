# csmon

Current Situation Monitor. Harvest public sources, collapse them into desks, and read in place. The **Home** dashboard is the start: bad weather, earthquakes, war, and civil unrest, plus a map of where coverage relates. Cyber desks rank CISA Known Exploited Vulnerabilities and mine vendor / CVE / ransomware signals so a software owner can see **what to patch** and **why it is urgent**.

Navigation is desks, not a firehose. Filters live in the URL so a view can be bookmarked (`?desk=patch&risk=p0&stack=linux&ransomware=1&layer=12&person=Jane`). The left **desk rail** is grouped: **Situation** (Home, Brief, Newspaper, Pulse, Weather), **Cyber** (Advisories, Patch, Product watch), **Tools** (Scan, People, Documents, Reports, Feeds, Sources), then **Live filters** for named searches you keep (`csmon.user-desks`). The rail says desk, range, and filters are in the link, and that unread and sort stay in this browser. **New filter** asks for a name and a search line (the same line as the board search). Saving it applies the filter and leaves it on the rail. The Advisories count is the number of story cards on that desk for the current time range, not every advisory-shaped row in the loaded corpus. The **investigation bar** under the header is the Active row: desk, time range, **No filters** when nothing else is set, unread backlog, open report, **Copy view**, **Clear**, and **Unread only**. **Copy view** copies desk, range, and filters. Unread and sort stay in this browser, and the button says so. **Clear** stays on the row; desk and range remain. Primary filter chips stay visible; **More filters** opens origin, platform, topics, places, vendors, CVEs, and people. Custom filters and **user desks** can also be named and saved in the browser.

Maps are their own panes, never a background under copy. **Home**, **reader**, and **stats** use **Leaflet + OpenStreetMap** inline (lazy-loaded on the Home board until visible). Story pins are **count bubbles**: nearby stories merge, and zooming splits them until a city opens into its stories. **Heat** replaces those bubbles with a density layer of the same points. A **timeline** under the map plays inside the current time range (1x across about 20 seconds, or 4x); the bubbles, heat, feed, stats, and brief follow the playhead. **All, Weather, Quakes, War, and Unrest** sit on the map and set the same topic filter as the rest of the board. The **eye** on a lane reads **Hide** while that topic is visible and **Show** when it is hidden. Click it to hide the topic from the mix; click **Show** to bring it back. **Feed** and **Stats** list the stories inside the current map frame — pan or zoom and the list changes — and a cluster pin narrows the feed further. **Brief** is that same frame: how many stories, how many have two or more independent origins, Pulse rising labels that appear there, the most-corroborated stories with their source names, places with their lane, and watches or hypotheses that match this filter. **Start a report** sends those stories into a new briefing and opens the Reports desk. Toolbar zoom/fit/world plus **expand** opens a full-screen pop-out of the same map. Map height on situation maps is resizable (`localStorage`). The page URL keeps the map camera as `lat`, `lng`, and `z`, and **Copy view** copies it with the desk filters. The investigation bar coverage line, on situation desks, is stories on the map, enabled sources fetched in the last 6 hours, and items with no geocoded place.

Click a **source** (Home top sources, a card chip, or Sources) to drill into that layer: a source dossier lists its items even if other chips would have hidden them. Source chips are tag-sized like topics: short names, thin padding, wrapping inside the card instead of overflowing a Scan column. RSS feed titles are not treated as authors. CISA and similar feeds no longer go blank because a leftover topic filter was still on.

Click a **map place** (a city/country dot, or a country fill) to open a place dossier: stories, topics, and sources that mention that location. **Ireland**, **UK**, and **US** stay pinned in the chip row even when the catalog is quiet. Ireland matches copy in the title and summary (`Irish`, `Dublin`, `Cork`, `Galway`, `Limerick`, `Belfast`, `Éire`), not only stored location tags. London and UK share a family so the London-area pin still shows British coverage even when older items were tagged only as UK. Shipping chokepoints (Hormuz, Malacca, Suez, Panama, Bab el-Mandeb, Gibraltar, Bosporus) are tagged the same way when they appear in copy.

## How to consume

Default is **Home**.

| Desk | Use when |
| --- | --- |
| Home | Situation dashboard. Click **tech**, a top source, a map place, or a person to filter or drill in. Under the four lanes, the **Families** strip counts items per topic family for the range with ▲/▼ against the previous window of the same length; click a family to add it as a filter. |
| Brief | Clustered stories, 2+ sources first, topic/place/vendor chips. Lowest cognitive load. |
| Newspaper | Front page of the current range and filters, set as a white and sepia broadsheet. A **world today** map sits under the masthead: up to five leading stories with a mappable place, each with a pin and a short headline. A hamburger on the masthead lists **topics only**; pick one to keep that topic on the front page, or **All topics** to clear it. Then one lead story, then columns of teasers, ranked by independent sources and then recency. Click a story, including a map callout, to open the article in a layer over the page, with a smaller image when the page has one, an **×** to close, and **Original source**. |
| Scan | Every item, unclustered. The board says so on the first screen. Click a source name to isolate that layer. |
| Pulse | **What's rising.** Topics, places, vendors, people, and organisations vs the previous half of the time range (sparklines, ▲/▼/new). Click a row to filter. The family row on top (**All**, **Security**, **Conflict**, …) keeps trend rows for that family's topics plus the places, people, and organisations seen with them. |
| Weather | Storms, floods, heat, and official warnings from the hazard RSS lanes. |
| People | Three tabs. **In the news**: people the stories are about (gazetteer figures such as heads of state, plus role-anchored names like "Foreign Minister Wang Yi"), each with role and a 7-day sparkline. **Organisations**: threat actors (with attribution, e.g. "attributed to Russia"), ransomware groups, armed groups, agencies, militaries, and international bodies, grouped by kind. **Bylines**: journalists and authors split from the author field, with the outlets they wrote for. Click a row to filter; right-click to filter, open its dossier, exclude it, copy the name, or save it as a live filter. Each row lists **sources** (filled chip = subscribed layer, outline = pool only). Click a source for a **preview** pane; right-click to subscribe/unsubscribe or preview. |
| Documents | Reports, PDFs, and advisory-shaped items. |
| Reports | Briefings you compile from Read in place. Full page extract, edit, archive, delete, print to PDF. |
| Advisories | Cyber-classified items plus security RSS (CISA, Krebs, BleepingComputer, NCSC). The rail count matches the story cards in the current time range. |
| Patch | CISA KEV. Exploited CVEs, due dates, ransomware flag, filter to your stack. Each card carries a FIRST **EPSS** tag; **Rank → EPSS** orders the backlog by exploitation probability. |
| Product watch | A list of product names you type, stored in SQLite. Opening the desk clears board filters so the list covers the current time range. The desk shows only products that appear in title, summary, or a stored extract. Each row is the product, then a synopsis of the most relevant story (title hit, then summary, then extract; then source count, then recency). Products with no coverage stay off the list. Click opens the article in a layer over the list, with **×** to close, **Read in place**, and **Original source**. The overlay prefers a publisher page over a Google News or social copy of the same story. |
| Feeds | Subscribed RSS, nested by category, then title, then the item. The pane shows **Last update** with the date and time of the newest fetch among the feeds in view. Duplicate rows drop out when two items share a canonical URL (`lib/rss-dedupe.ts`: tracking params, `www`/`amp`, trailing slash); the kept row notes how many copies were folded. Distinct URLs stay even when a feed reuses a headline. The pane is `components/rss` and only receives feed and article lists, so it can move to its own app later. Full-page extract stays on Read. |
| Sources | Layers as objects: origin, item count, latest headline, grouped under their **category** (click a category header to filter the board to it). Click a layer to scan it. **Table** switches to a sortable table with **Type**, **Category**, last fetch, status (ok / unchanged / error ×N with the message), new items from the last pull, and the next scheduled pull. |
| *Your desks* | **New desk** or **Tune** pins or edits filters on the rail (`c-…` in the URL). The rail shows the **desk name** you typed (one line), not the query sentence. **edit** on a custom desk retunes place, RSS, topic, query, and which board it opens. Open the desk and the row **Within {name}** nests narrower filters under it (same row on the left rail and above the board). Nothing selected shows the whole desk. On a sports desk the chips offered are the leagues already in the items (NFL, Soccer, and so on). Click **NFL**, then **Soccer**, and both stay (any match). Click a chip again, or **Show all**, to clear it. Type a name such as **Chelsea** and **Add** to keep that filter on the desk. Hover the desk or a chip for how the nesting works. Card tags do the same toggle, and the active chip shows an outline so you can turn it off. |

Click a story to **read in place**. When copy or links name a **CVE** (including `nvd.nist.gov/vuln/detail/…`), the reader loads the official **NVD JSON API** (not HTML scraping) and shows CVSS, whether a **patch/fix** is listed, fixed versions, **mitigation** and **release notes** links (from NVD reference tags), vendor advisories, and CISA required action when present. `GET /api/nvd?cves=…`.

The pane is a dossier, not a shrink of the card: a **context strip** shows desk, range, and **clickable filter chips** (search, place, topic, layer, etc.); clicking a chip closes the reader and keeps you on the same investigation. On large screens you can have **board · reader · place/source dossier** at once — the place or source pane stays open beside the reader instead of replacing it. Then every contributing source’s full title and summary, a map of related places, an **At a glance** strip (read time, places, up to three lead sentences, KEV when relevant), page extract (Mozilla **Readability** when it beats cheerio selectors, else legacy cheerio; a wall of text with the paragraph breaks stripped out is split back into paragraphs and section headings), deep dive, the **Connected** panel, similar articles, related board stories, documents, people, and KEV hits. Topic chips in the reader show the family dot and the same "why this topic" tooltip as cards. On a wide screen, drag the left edge of the pane (or double-click it) to widen the reader; the width stays in `csmon.reader-width`. Topics, places, vendors, people, CVEs, and source names are all filters — they stay on the current desk. **View page** opens the original article in a new tab (news sites block embeds). Related stories and page links open forward; back / Esc walks the trail.

**Report** on the reader sends the story into a briefing, including the same full page extract you see in Read in place (paragraphs, CVEs, vendor/advisory links), not only the RSS title and blurb. The first time you are prompted for a **report title**; after that you can keep adding stories to the same open report. The **Reports** desk lists open and archived briefings. **Make me a report of…** (the desk form, or the command palette) takes keywords plus the desk and chips already on screen, and a time range you set. It searches stored stories in that range, clusters them, and writes a **synopsis** that introduces only the elements in the report (a shared CVE, otherwise a place, otherwise a topic), with source names, counts, and dates. That text is saved on the report. An optional local model, **Qwen2.5 7B Instruct** (`CSMON_REPORT_MODEL=qwen2.5:7b-instruct`, Ollama at `127.0.0.1:11434`), may rephrase the same synopsis; a failed or unfaithful rewrite is discarded and the report is still saved. Story text is not sent off the machine. Each report has a bright title, the synopsis, a hard separator between stories, edit title / reorder / remove, archive or delete, **Download PDF** (the browser print dialog, Save as PDF), and **Download Markdown**. Per story, set **confidence** (Verified / Likely / Needs work / Noise); it appears in the document and in **Print to PDF**. Toggle **Timeline** on a report for a chronological synthesis (dates, places, extract age). Reports live in SQLite (`reports`, `report_stories`) and cache in `csmon.reports` for the first load. Older briefings that only stored the RSS summary pull the full copy when you open them. Items cited in a report (or a watch hit) are skipped by retention purge.

**Pulse → Brief.** On **Pulse**, each trend row has **Brief · N** — apply that topic/place/vendor/person filter and jump to **Brief** with the matching item count. **Saved → Filters → Hypotheses** (up to three lines on a named filter). When the board matches that saved filter, the reader shows the hypotheses and lets you tag the open story **Supports / Neutral / Contradicts** (stored in the browser). A dismissible **Getting started** checklist (load feeds, home location, save briefing) appears until you finish or dismiss it.

**Evidence store.** Read in place writes the page extract to `extracts` and indexes title / summary / body in FTS5 (`items_fts`). Search and Pulse then hit the same corpus, including older extract matches that were off the 500-item board. Ingest also mines people, orgs, places, vendors, CVEs, and threat IOCs into `entities` / `item_entities`.

**Typed search.** The board search line accepts prefixes: `source:cisa cve:2024- ioc:sha256 place:Ireland -topic:sports`, plus `person:`, `org:`, `type:cert` (source type), `category:"Endpoint & EDR Vendors"`, and `family:security`. Bare words still do substring / FTS. `OR` joins the next term. Tune / Query builder stays as extra `qb=` rules. While typing, a suggestion list (`lib/search-suggest.ts`) offers field prefixes and then values from enabled layers, places, topics, vendors, authors, named people, organisations, CVEs, source types, categories, and families on the board. `Irel` or `Ireland` offers `place:Ireland` (Ireland, UK, and US stay in that list). `place:` lists places. Arrows move, Tab/Enter accepts, a leading `-` is kept for negation. **Enter** with no suggestion open turns typed facets into Active chips (`place:Ireland` becomes the place filter) and keeps free text in the search box. **Palette** sits on the search row and opens the command palette (`Ctrl K`).

**Filters and the Active row.** Every constraint on the board is one **facet** (`lib/facets.ts`): search text, topic, family, tag, nest, place, person, org, vendor, CVE, layer, source type, category, origin, platform, rising, stack, ransomware, risk, and Query-builder rules. The **Active** row is always on screen. With no other facet it reads **No filters**. Each facet is a chip with its kind icon; hover shows the typed form (`org:APT28`), click removes it. Pinned places read **Place · Ireland**, with the count beside the name. The tooltip says the chip sets `place:Ireland` and matches a stored place or a mention in the title or summary. A place filter that leaves ungeocoded items off the board adds “N with no place” next to the story count. The layer total is a number, not a chip. **Time range** is labeled at every width. Negated facets read "not …" with a strike-through and an **eye-off** icon — click it to show that value again. **Clear N** removes every facet and keeps desk, range, and an open dossier; the copy button copies the whole view as one search line. **Exclude** in any chip menu writes a negated facet (`not=topic:sports,source:12` in the URL). Topic chips, family chips, Home lanes, and the map **Weather / Quakes / War / Unrest** tabs also have an **eye**: click it to hide that topic from the mix (same as Exclude), click again to turn it back on. Clicking the chip label still isolates to that topic. Switching desks keeps your facets and shows "Kept N filters from Brief" until you dismiss it. **Clear** on that note drops the filters. A custom desk that replaces the board says "Replaced filters with {name}." Esc dismisses the note. New URL params: `org`, `stype` (comma list), `cat`, `fam` (comma list), `not`, `cve` (comma list), and `dossier` (`org:APT28`). **More filters** opens with **Filter by anything…**: type to search every facet value on the current board with the count each would keep (Enter adds, Alt+Enter excludes, `place:` / `org:` / `type:` narrow the kind). Below it, the browsing rows stay: origins, stack chips, countries, vendors, CVEs (a CVE chip adds a `cve` facet), people, organisations (threat actors in red), one short row per topic **family** with its topics and subtags and counts, and a **Source type** row with counts.

**Topics.** Ingest scores every item with `scoreTopics` (`lib/topic-rules.ts`): weighted title/summary signals per topic, source hints (a CERT feed leans cyber, a hazard agency leans weather), vetoes for sport and entertainment phrasing, and a threshold. A security podcast titled Stormcast, or copy that names the Internet Storm Center, is vetoed as weather (`CLASSIFIER_VERSION` 7 re-scores older rows). The stored `items.topics` list is the single truth for lanes, chips, filters, and counts. Topics belong to nine **families** (`lib/topic-families.ts`): Security (cyber), Conflict (war, conflict, unrest, defense, nuclear), Hazards (weather, quake, disaster, climate), Politics (politics, diplomacy), Economy (markets, energy), Technology (tech, ai, science), Health, Sports, and General (no topic). Each chip carries its family colour dot and chips sort by family. Hover a topic chip on a card or in the reader for why it is there ("Security · cyber — CVE id, vulnerability, CERT source"). **Reclassify** sets topics on the server and locks them (`items.topics_locked`); a lock icon marks the card, re-ingest keeps your topics, and the menu's **Reset to automatic** clears the lock. Topic overrides saved in the browser by older versions are posted once on load. When the classifier changes, `CLASSIFIER_VERSION` rises and the scheduler re-scores up to 2,000 older items per tick (newest first), also cleaning bylines and re-indexing entities. **Options → Data → Classifier** shows how many items wait and **Re-score now** runs it in the foreground (`GET/POST /api/items/reclassify-all`). Single items: `POST /api/items/reclassify` with `{itemId, topics}`, `{items:[…]}` (up to 500), or `{itemId, reset:true}`.

**Source types and categories.** Every layer has a **type** (`lib/source-types.ts`): wire, outlet, government, CERT, vendor, think tank, hazard agency, blog, aggregator, social, or data feed, derived from the intel catalog, platform, category, and host, and editable in the source library. Source chips show a one-letter type mark and the layer’s full name; story cards with a government, CERT, or hazard-agency origin show an **Official** badge, and its tooltip (and the "+N more" tooltip) break origins down by type ("2 CERTs · 1 vendor · 6 outlets"). The **category** is the OPML folder, the intel pack, or what you typed in the library; the Feeds desk, Sources desk, and the `cat` filter use it.

**People and organisations.** The author field is split into people (`lib/bylines.ts`): roles ("Senior Correspondent"), outlet names, and feed titles are dropped, and "A and B" becomes two bylines. Stories are also scanned for gazetteer figures (`lib/gazetteer/people.ts`) and role-anchored names, and for organisations (`lib/gazetteer/orgs.ts`: APT groups with aliases and attribution, ransomware groups, agencies, international bodies, armed groups; ambiguous names need context). Cards show up to two organisation chips, threat actors and armed groups first with a red outline for threat actors; click to filter, right-click for Only / Exclude / Watch. Threat actors carry an attributed country and are never pinned on the map as if they were located there. The `person` and `org` facets match whole words and aliases.

**Menus.** Every card has **Read**, then **Link** / **Hide** (revealed on hover on pointer devices), then **⋯**. The ⋯ button, right-click, the ContextMenu key, or **Shift+F10** on the focused card open one shared menu (`components/monitor/context-menu.tsx`): Read in place / Open original / Add to report / Watch this story / Find other coverage; Filter (only this source, topic, place); Triage (mark read, hide, mute layer); Copy (link to card, Markdown citation, title + URL); Organise (display only, display collection, save to My desk, reclassify). Right-click a topic, place, vendor, organisation, or source chip for Only / Exclude / Watch (Exclude adds a negated facet to the Active row); source chips also offer Refresh layer, Copy feed URL, and Mute.

**Reader selection.** Select 3–1200 characters in Read in place for a popover: **Search board** (quoted phrase), **Watch phrase**, **Quote to report** (adds the text to the story's highlights in the open report, or starts one), **Copy**. Highlights render as a "Highlighted" quote block in the report and in Print to PDF.

**Syndication.** Corroboration counts **independent origins**, not layers (`lib/syndication.ts`). Within a story, layers are folded into one origin when they carry the same canonical URL (scheme, `www.`/`m.`/`amp.`, AMP paths, `utm_*`/`fbclid`/`gclid` and similar stripped), the same wire byline (Reuters, AP, AFP, PA, Bloomberg, dpa, ANSA, EFE), or near-identical title + summary text (5-word shingles, ≥50% overlap). Cards show **N sources** for origins plus a dashed **+N syndicated** badge whose tooltip names the folded layers. Brief sorting, the **2+ sources** filter, Home lanes, and the reader header all use the origin count.

**Connections.** `lib/connections.ts` counts, at story level (syndicated copies count once), which topics, places, people, organisations, vendors, CVEs, categories, and source types appear together with the current view more than usual across the range: lift = (share in the view) / (share in the range), with at least 2 stories and lift ≥ 1.3. Whenever a facet is on, an **Often with** row sits under the Active row with up to 8 suggestions ("Ukraine 3.1×"); click adds the facet, Alt+click or right-click excludes it, and the tooltip spells out the counts. It stays hidden on Patch and Reports. Read in place has a **Connected** panel above Similar articles: every person, organisation, place, vendor, and CVE in the story with "N other stories in range", the top three headlines, and **Filter** / **Dossier** / **Watch**; vendors note "N in KEV · in your stack". **Dossiers** generalise the place and layer panes: `?dossier=org:APT28` (or any `kind:value`) opens an entity pane with header (role, aliases, attribution), **Filter / Exclude / Watch / Save as live filter / Add all to report**, an activity sparkline with today's count, coverage by source type, connected entities (Shift+click opens their dossier), and stories ranked by origin count; vendor dossiers add a **Cyber chain** (KEV entries with EPSS when loaded, threat actors seen with the vendor, "In your stack"). `dossier=place:…` and `dossier=source:…` open the existing place and layer panes. With a report open, Brief and Scan cards that share an organisation, CVE, or vendor with a story in it show **Links to your report · APT28**; click to add the card's story.

**Trail.** Each view (desk + facets) that stays put for 1.5 s is recorded in `sessionStorage` `csmon.trail` (40 entries, repeats collapse). The investigation bar has **◀ ▶** and a **Trail** list ("Brief · war · Ukraine · 63 stories · 4 min ago"); `[` and `]` step back and forward. **Save trail to report** adds the steps with UTC times as a "Method" highlight on the first story of the open report. Views opened on three different days within 14 days (`csmon.view-visits`) offer "You open this view often. **Save as live filter** · Not now"; after saving, csmon offers once to **Watch** the same search line.

**Help.** `/help` is an illustrated user guide: sidebar navigation, search, screenshots of Home, Brief, Pulse, Sources, Patch, and Read in place, plus prev/next between topics. Open it from the toolbar **Help** button, **Options → User manual**, the getting-started checklist, or the command palette (**User guide**). Maintainer sections stay linked from the help header.

**Keyboard.** `/` focuses search. `Ctrl/⌘ K` opens the command palette: every facet value on the board in range (topics, families, tags, places, people with role, organisations with attribution, vendors, CVEs, layers, categories, source types) with counts, plus desks, saved filters, watches, and actions. In the palette, **Enter** adds the value as a filter, **Shift+Enter** opens its dossier, **Alt+Enter** excludes it, and **Ctrl/⌘+Enter** starts a watch; typing `place:`, `org:`, `type:`, or `family:` narrows to that kind; ranking is prefix, then word start, then substring, with ties broken by count and your last 20 picks (`csmon.palette-recent`). An empty palette shows **Recent** picks and trail views, then **Often with** for the current view. `[` / `]` walk the view trail. `j` / `k` move the focused card, `Enter` opens it, ContextMenu key or `Shift+F10` opens its menu, `h` hides, `u` undoes, `r` sends the focused story to the open report (or starts one) and shows a short **report toast**. `1`–`8` jump Home through Reports. `?` is the cheatsheet. Esc closes the palette, then the reader.

**Watch.** Save watches from **Saved → Watches** or the palette. New matches are logged, stay off the purge list, and can POST to an optional public ntfy URL. Click a watch (palette, Saved dialog, or the orange hits chip) to reopen its query and desk. The investigation bar **Report** chip opens the active briefing on the Reports desk.

Hover a source, filter chip, or outbound link for a tooltip (destination URL or what the filter will do). Desk labels already show their hint, so the rail does not duplicate it. Tooltips appear after a short hover and hide as soon as the pointer leaves.

Filter with topic chips (including **AI** and **Sports**), pinned **place** chips (**Ireland**, **UK**, **US**), other country/city chips, vendor chips, **CVE** chips mined from copy, ransomware, a **layer**, origin (**intel**, **explore**), **RSS**, **rising** (topics/places/vendors/people that accelerated vs the previous half-window), search, time range, **2+ sources**, and the **Query** builder (`equals` / `not equal` / `contains`, combined left-to-right with **AND** / **OR**). A place like Ireland also matches words in the article text and stored extracts. Search also matches mined CVE IDs and extract body. Query lives in the URL as `qb` (for example `?qb=title.contains.SharePoint|and.vendor.eq.Microsoft`) and as a typed line in `q` (`source:cisa cve:2024-`). **Tune** edits those fields as a form and shows a **live match count** (items, and approximate **story** count on clustered desks) while you edit. **Set up monitoring** (empty board or **Sources**) runs a **Quick** path (world + security + hazards + KEV, optional politics + **Politics** desk on the rail) or **Full customize** (pick packs, home, watch). Loading politics can pin a **Politics** user desk (Brief · topic politics · intel origin). Story cards on Brief / Pulse show **corroboration** badges: source count, **Rising** when a topic/place/vendor in the story is hot, and **KEV** when copy hits the loaded catalog. **Sources** includes a **corpus analysis** card (SQLite totals, cache, GDELT/ACLED layers) with a link to `/stats`. **Saved** (header) is one dialog with tabs: **Filters** (named URL snapshots), **Briefing** (default board + enabled layers), and **Watches** (alert queries + ntfy).

**Sources** lists every enabled layer. Click **RSS** to keep only RSS feeds, then click **Ireland** (or Tune a place) to hide layers with no matching copy. The same chips work on Brief and Scan.

**Speed.** Brief and Scan paint the first 80 cards, then **Show more**. Clustering runs once per time range (token index, not every-pair), and the reader and reports panes load only when you open them. SQLite uses WAL and writes items in a transaction.

**Pulse / trends.** Compare this half of the time range to the half before it (`24h` is last 12h vs the 12h before; `all` is last day vs the day before). A row is **rising** if volume jumped ≥25% and at least +2 items, **new** if it was absent and now has 2+, **falling** if it dropped ≥25%. Sparklines show the shape. Home **Rising now** uses the same scores. The **rising** chip keeps only items that carry a rising or new topic, place, vendor, or person. Click a trend row to filter.

Cards have **Hide** (drop from the board) and **Read** (keep, mark as seen). **Link** (or right-click **Copy link to card**) copies a URL with `?item=<id>` plus current desk filters; opening it scrolls to the card and opens **Read in place**. **Right-click** also offers **Display only** / **Add to display collection** (pins item IDs in `csmon.display-collection`), **Save to My desk…** (guessed title from place/topic/tags/title; filters include topics, tags, place, and source layer), and **Reclassify** (topic tags persisted in SQLite; the board, open reader, and topic chips update immediately). NVD / patch panels in the reader only run for CVEs mentioned in the item’s RSS title or summary (not unrelated CVEs buried in a page extract). **Brief / Scan cards** show the same feed-mined CVEs with **KEV** and **EPSS** chips when loaded (no need to open Patch desk first). **Shift+click** a topic chip on a card removes that tag (e.g. drop a wrong `conflict` on a weather warning). The board time range uses **article publication date** only (`published_at` from RSS/Atom or page meta)—not when the row was ingested. Items with no publish date are hidden outside **All**. **Read in place** can backfill `published_at` from the live page (JSON-LD, `article:published_time`, `<time datetime>`). Header **Sort** orders by newest, topic, tag, place, or source. **Tune** can set **Topics (any)** and **Tags (any)** on custom desks (`topics=` / `tags=` in the URL). **Briefing** (next to Filters) saves **My briefing** to the browser: desk, topic, place, range, rising, 2+ sources (`cross`), layer focus, and which layers were enabled; **Apply** restores that view and re-enables those layers. **Undo** in the header walks the last hide/read. Triage lives in `csmon.triage` / `csmon.triage-undo`.

**Follow next** on the right is auto-explore: hosts that keep showing up in coverage and are not layers yet. **Add** discovers a feed and turns the host into a layer. **Skip** hides that host (`csmon.follow-skip`). Under that, **Unused sources** are layers already in the catalog with the switch off. **Subscribe** turns the layer on. **Preview** lists its items without turning it on. Right-click still offers the same menu. Search with **Find unused sources**. Collapse the rail; it stays collapsed in `csmon.follow-open`. The rail is hidden on Feeds so the category, title, and article columns can use the width.

## Home / hazards

Home is the current-situation board. The four lanes and the map come first. Topics, top sources, people, and rising sit behind **Topics, sources, and people**. A topic, source, person, or place filter replaces the lanes with the same story cards as Brief (tags, summary, source chips, Hide / Read), packed on the masonry board.

Lane membership is the stored topic or tag. Bad weather keeps storms, floods, heat, and official warnings. Stormcast stays out of that lane, and a cyber item stays out unless the copy names one of those events, including when an older row still carries a weather tag. Card summaries are one spoken sentence (`displaySummary`). WMO/NHC product headers, a summary that repeats the headline, bare URLs, copyright lines, and “0 deaths / 0 displaced” boilerplate stay off the card.

If the client has not attached within a few seconds, the header says the controls have not started and the map slot keeps a 280px placeholder. A started client hides that notice and opens the Leaflet pane. Reader body copy stays 14px with a measure near 68 characters.

| Lane | What it catches |
| --- | --- |
| Bad weather | Storms, floods, heat, wildfire, and official warnings from stored hazard items |
| Earthquakes | Quakes, aftershocks, tsunami watches; USGS M4.5+ pins on the map |
| War | Combat, invasion, airstrikes, front lines |
| Civil unrest | Protests, riots, coups, martial law |

**Load hazards** pulls USGS, NWS alerts, NHC Atlantic, Met Éireann, Met Office UK, GDACS, and Crisis Group. World RSS still covers the wire desks.

Live panels under the lanes (not stored as items):

- **Natural events · NASA EONET** (`GET /api/hazards`): open events from the last 10 days (`eonet.gsfc.nasa.gov/api/v3/events`), skipping sea/lake ice, snow, water colour, and man-made categories. Latest geometry point (polygon → centroid) is pinned on the Home map; magnitude (kts, acres) shows when present.
- **Internet outages · IODA** (same route): country-level outage summary for the last 24 h from Georgia Tech IODA (`api.ioda.inetintel.cc.gatech.edu/v2/outages/summary?entityType=country`), ranked by overall score, with event count and which signals moved (BGP routes, active probing, Google traffic, darknet telescope). Each row links to the IODA country dashboard.

**Live flight and weather processors are removed.** There is no Flights desk, no OpenSky or HexDb calls, and no `/api/flights`, `/api/aircraft`, or `/api/weather`. Open-Meteo and MeteoAlarm are not fetched. The Weather desk and Bad weather lane still show hazard RSS items already stored as stories. **Home location** stays in Options as a saved preference for setup; it does not query a map radius.

## How the graph is linked

Sources are not a dump of unused handles. A source is a layer you chose (or auto-explored) with an origin (`self` / `follow` / `intel` / …). It only earns a place in a story when it actually published an item.

```
Source (layer, origin, freshness)
  └─ Item (title, summary, url, topics, places, language)
       mined → CVE, vendor, ransomware
  Story = items clustered by URL, shared CVE, or title overlap
  Story ─related─ Story (shared CVE / vendor / similar copy / same place+topic)
  Story ─similar─ Story (title overlap that did not meet the related bar)
  Story ─KEV─ catalog row when a CVE is on both
  Story ─map─ geocoded places + USGS quake points
  Place (city/country) ─mentioned─ Item / Story
  Person (author or named figure) ─wrote/mentioned─ Item
  Document (PDF / report / advisory) ─cited─ Story
```

Read-in-place walks that graph. Isolated sources with zero items are pool only — they do not corroborate anything until they fetch.

Deep dive (in the reader) extracts language, places, dates, quotes, and short briefing bullets from the dossier copy.

**Vulnerability response** (Read in place, CVE stories): **KEV/NVD/CWE catalog plan** via `POST /api/vuln/response` — incident steps, three-part checklist, MITRE CWE mitigations (`GET /api/cwe?cwes=…`), mitigation links, threat IOCs (excluding vendor/CERT reference URLs). Rules and floors in `lib/laya-rules-fallback.ts`, `lib/vuln-response-checklist.ts`, `lib/incident-response-plan.ts`. Snapshots attach to reports as `vulnPlan`.

## Language

Each article gets a detected language (HTML `lang`, script, or function-word scoring). Options stores a **home language**. From the reader, translate the dossier via the public MyMemory API (cached 7 days, 450-character chunks). Auto-translate can run when the article language differs from home.

## Patch / risk (software owners)

CISA KEV is the exploited-in-the-wild catalog. That is the patch list; CVSS-only queues are mostly noise.

| Risk | Meaning |
| --- | --- |
| Patch now (P0) | Added to KEV in 21 days, due in the next 14 days, or ransomware use listed in 45 days |
| This window (P1) | Ransomware use, or added in 90 days |
| KEV backlog (P2) | Older exploited entries — still patch if you run the product |

Type your stack (`microsoft, openssl, chrome, apache`) to hide vulns that do not match vendor/product. Vendor chips and the ransomware toggle further slice both KEV and advisory copy.

**EPSS.** The Patch desk asks `GET /api/epss?cves=…` for up to 400 visible CVEs; the server batches 100 per call to `https://api.first.org/data/v1/epss` and caches each score as `epss:CVE-…` for 12 h (misses cached as `null`). Tags are tinted hot (≥10%), warm (≥1%), or cool. **Rank → EPSS** sorts by score; **CISA risk** keeps the P0/P1/P2 order. KEV says a CVE is exploited; EPSS orders a long backlog.

**OSV.** For CVE stories, Read in place shows an **Open-source packages** panel under NVD: `GET /api/osv?cves=…` (max 4) loads the CVE from `https://api.osv.dev/v1/vulns/{id}` plus up to two GHSA aliases (CVE records alone usually carry only git ranges), then lists ecosystem, package, fixed versions, and last-affected versions with links to osv.dev. Cached as `osv:CVE-…` for 24 h.

**CIRCL Vulnerability-Lookup** ([circl.lu/services/cve-search](https://circl.lu/services/cve-search/)). Read in place asks `GET /api/circl?cves=…` (max 4) for sightings on `https://vulnerability.circl.lu/api/sighting/`. Each CVE shows exploited and proof-of-concept counts, recent sighting notes, and a line that lines those sightings up with the loaded **CISA KEV** catalog (both record exploitation, CIRCL only, or KEV only). A sighting whose host is already a layer names that layer. Cached as `circl:sight:CVE-…` for 6 h. CIRCL logs these lookups on their side.

The same service's feeder Atom feeds are security-pack layers, not a dump of every CVE. **Load security RSS** adds CERT-FR advisories and alerts, CERT-Bund, NCSC-NL, Red Hat, Cisco, Siemens, GitHub advisories, and OpenSSF malicious packages (`https://vulnerability.circl.lu/recent/<source>.atom`). NVD, cvelistv5, CISA CSAF, Microsoft CSAF, EPSS, and the KEV catalog stay on the APIs csmon already calls. On ingest, an advisory that does not name a CVE in the title is looked up (`circl:cves:<id>`, 24 h) and the CVE ids stored on the record are written onto the title, so the item clusters with news, KEV, and any other layer that names the same CVE. A CVE mentioned only inside a sentence is not copied, so one advisory does not merge with a different id it only discusses.

NVD link opens in the reader pane. **KEV** button refreshes the catalog (cached 1h). The scheduler reloads it when the stored snapshot is older than that hour, so a CVE added yesterday shows on Patch without another click. KEV rows are the Patch desk, not board stories: a catalog entry with no matching article does not appear on Home or Brief. **RSS** adds a public feed or discovers one from a site. **Options** is a header button. It stores default desk, range, stack, compact layout, home language, home location, palette, auto-translate, and auto-load of security RSS / hazards / KEV. **Board** is the first tab and previews compact cards and the palette. Palette choices are **Match system**, Light, and Dark. Match system follows the browser and is the first paint when nothing is saved. Retention, the classifier, logs, and credentials stay on **Data**. A **Dark / Light** toggle in More still switches the palette immediately.

**Load world RSS** includes DW, France 24, and Sky News. Relief adds GDACS and OCHA. **Load security RSS** includes CISA, CISA ICS, **CSIRTS exploited**, **CCCS Canada**, Krebs, BleepingComputer, The Record, NCSC UK (all advisories), Schneier, Bellingcat, CFR, CSIS, Brookings, Defense One, War on the Rocks, Breaking Defense, The War Zone, The Diplomat, Al-Monitor, DoD news, The Hacker News, Dark Reading, MSRC, CERT-EU, and CIRCL Vulnerability-Lookup feeders (CERT-FR, CERT-FR alerts, CERT-Bund, NCSC-NL, Red Hat, Cisco, Siemens, GitHub advisories, OpenSSF malicious packages). **Load politics RSS** includes Politico (`politics-news.xml`), Foreign Affairs, Euronews, BBC Politics, and Reuters World via Google News (Reuters dropped public RSS; `feeds.reuters.com` no longer resolves). **Load tech RSS** includes Hacker News, Ars Technica, The Verge, MIT Tech Review, arXiv cs.AI, OpenAI news. **Load markets RSS** includes CNBC, MarketWatch, BBC Business, White House, Federal Reserve, SEC. **Load sports RSS** includes BBC Sport, BBC Football, Guardian Sport, ESPN, NYT Sports, and Sky Sports. **Load hazards** includes USGS (significant + M4.5+), NWS CAP alerts, NHC Atlantic, Met Éireann, Met Office UK, GDACS, Crisis Group. **Advisory feed health** — `/stats` lists CISA + CSIRTS + CCCS probe results (15-minute cache, **Probe now**); **Load security RSS** refreshes probes. The probe reads the start of the body, so CISA’s all-advisories feed still counts as up when that file is large (full advisory HTML in each item, about 6 MB). Refresh accepts an RSS body up to 12 MB. If CISA RSS fails, enable the CSIRTS layer.

**Reddit ingest is removed.** There is no subreddit loader, sunset banner, or OAuth form. Migration `011_drop_reddit` disables any layer whose key is `rss:reddit:combined`, whose handle is `reddit`, or whose URL is a Reddit feed. Items already stored stay in SQLite. A pasted `reddit.com` URL is an ordinary web or RSS target. Share buttons on reddit.com are still dropped when extracting article links. Use Bluesky, GDELT, or wire RSS for that beat.

**GDELT** (header **Intel → GDELT**) is the [GDELT Project](https://www.gdeltproject.org/) DOC 2.0 article API. **Ingest is paused by default** (`CSMON_ENABLE_GDELT=1` on the server to turn on). When enabled: queries live in `csmon.gdelt`, **Load GDELT** registers layers (`gdelt:{id}`, origin `gdelt`), **one HTTP call every ~6s**, 429 → **90s cooldown**. Probe: `node scripts/test-gdelt.mjs`. Credit GDELT.

**ACLED** (header **Intel → ACLED**) pulls structured conflict/protest events when `ACLED_USERNAME` and `ACLED_PASSWORD` (myACLED) are set. **Ingest is paused by default** (`CSMON_ENABLE_ACLED=1` plus credentials). Profiles save in `csmon.acled` and register as `acled:{id}` layers (origin `acled`). See Options → Data for setup steps.

**Other geopolitical APIs** from the [2026 comparison](https://www.worldmonitor.app/blog/posts/free-geopolitical-data-apis-2026/): USGS and GDACS are in **Load hazards**. UCDP, NASA FIRMS, and Cloudflare Radar still need separate keys.

This is not an asset inventory. It tells you what is being exploited and how soon CISA expects a fix; you still map that to the software you actually run.

Public APIs and RSS only. No recon scanners or unauthorized probing. Maps use Natural Earth country polygons, **OpenStreetMap** tiles, geocoded places, USGS GeoJSON, and hazard RSS. This is not Osiris RECON and not a targeting tool.

**X / Twitter.** No public RSS. No free API for new apps (pay-per-use credits). Nitter and other scrape proxies are out of scope. Bluesky remains the public social layer.

Public feed lists were expanded from [situation-monitor](https://github.com/hipcityreg/situation-monitor) config (tech, markets, think-tank/defense RSS). We did not take Finnhub/FRED keys, CORS proxies, or military-site overlays.

## What we take from Osiris (osirisai.live)

Osiris is a map/HUD that proxies many public feeds. Useful patterns for csmon: desks/layers, TTL-cached public CVE/KEV/news, keyword risk as a count not a model.

We reuse the **upstream public sources** (CISA, USGS-style RSS, vendor advisories), not Osiris’s own API and not RECON: no DNS/WHOIS/cert sweep, port scan, CCTV, flight maps, or `/api/osint/sweep`.

## Options

Browser-local (`localStorage` `csmon.options`): start desk, time range, stack, compact cards, home language, auto-translate, **home location**, **palette** (`light` / `dark`, follows the OS until you toggle), auto-load security RSS, auto-load hazards, auto-load KEV, **board item limit** (how many recent items SQLite loads onto the board; default 500), optional **update manifest URL**. Shared links still override via the query string.

**Options** is in the header and uses tabs (Board / Data / Help). Board shows a live preview of compact cards and the palette. **Open manual** is one pop-out at `/help` (user guide, **Source & filter code map**, **Lexicon**, Docker/update checklists). `/help/maintainer` redirects into that manual. **Data → Logging** is off by default. Turn it on to record refreshes, scheduler ticks, source-library edits, intel pack loads, and classifier runs in SQLite (`app_logs`). The list can delete selected rows or every row. Oldest rows drop after 2,000. API: `GET/PATCH/DELETE /api/logs`. **Data → Open analysis** opens `/stats`: SQLite size, outbound cache by kind, extract corpus bytes, layer counts by origin, plus **GDELT** and **ACLED** panels (items in DB, cached response size, OAuth token status for ACLED, last fetch, latest headline/event, status badge, **Fetch now**). API: `GET /api/stats`.

**Source library** (Options → Open source library, or `/sources/workbench`): every layer with last fetch, item counts, latest headline, stale/silent badges, and tips. Rows group under collapsible category headers and show a **Type** column; **Edit** sets **Category** (with suggestions from existing ones) and **Type**. Search (for example BBC) still edits the row you opened — name and feed URL come from the server catalog, not a stale browser draft. A refresh no longer overwrites a feed URL you pointed at a different RSS address. **Add RSS layer**, **Edit** (inline row), **Save layer** / **Save & refresh layer**, **Delete layer**. **Apply** saves all rows marked ● (unsaved). Per-layer **retention (days)** plus Options **default item retention**; **Purge by age** or **Run retention policy** trim SQLite items (age uses published or fetched time; items in a report or watch hit are kept). **Export JSON** / **Import JSON** — move custom RSS layers between installs. **Import OPML** takes a subscription list from a URL or an `.opml` file (for example `https://threatfilter.dev/feeds.opml`). Each `xmlUrl` becomes an enabled RSS layer; the folder path (`Security › Vendors`) becomes the layer's **category**, the folder name suggests its **type** (unknown folders default to blog), the OPML `description` attribute stays the description, and the site URL is `htmlUrl` or the feed’s origin. Feeds already in the library are skipped. New feeds are fetched. Lists are capped at 1 MB and 400 feeds. `POST /api/source-catalog` with `{ opmlUrl }` or `{ opml }`. **Save instance overrides** writes intel-linked layer edits to `CSMON_DATA_DIR/overrides/feeds.json` on the server; that file is merged over `lib/intel-feeds.ts` at runtime (volume survives rebuilds). API: `GET/POST/PATCH/DELETE /api/source-catalog` (`POST` `{ import: [...] }`, `PATCH` `{ saveFeedOverrides: true }`).

Saved custom filters live in `csmon.saved-filters` (name + full `BoardFilters` snapshot). User desks live in `csmon.user-desks` (label, `view` desk, filters including `platform`, `topics[]`, `tags[]`). Display-only collections live in `csmon.display-collection`. Compiled briefings live in SQLite `reports` (browser cache `csmon.reports`). Watchlists live in SQLite. GDELT queries live in `csmon.gdelt`. Older browsers may still have `csmon.subreddits` and Reddit OAuth keys inside `csmon.options`; nothing reads them. Applying filters writes the URL the same way chips do (`?place=Ireland&platform=rss&topics=war,unrest&tags=gdelt&qb=title.contains.Ireland`). Hide/read triage is `csmon.triage`; Follow next collapse is `csmon.follow-open`; skipped Follow next hosts are `csmon.follow-skip`. Reader width is `csmon.reader-width`.

## Caching

Outbound fetches go through SQLite `fetch_cache` so refresh does not hammer the same RSS/KEV/HTML/translation.

| kind | TTL |
| --- | --- |
| rss | 15 minutes |
| json | 30 minutes (includes GDELT DOC article lists) |
| kev | 1 hour |
| html | 6 hours |
| translate | 7 days |
| nvd (CVE JSON) | 30 minutes (same store as `json`; key `nvd:CVE-…`) |
| cwe (MITRE weakness JSON) | 7 days (`cwe:502,787…` via `https://cwe-api.mitre.org/api/v1/cwe/weakness/…`) |
| epss | 12 hours (`epss:CVE-…`, stored as `json`) |
| osv | 24 hours (`osv:CVE-…`, stored as `json`) |
| circl sightings | 6 hours (`circl:sight:CVE-…`, stored as `json`) |
| circl advisory CVEs | 24 hours (`circl:cves:<advisory id>`, stored as `json`) |

**Conditional requests.** `cachedGet` (`lib/http.ts`) stores `ETag` / `Last-Modified` with each 200 and, once a row is stale, sends `If-None-Match` / `If-Modified-Since`. A 304 re-arms the TTL on the cached body without downloading it, and the layer records status `not_modified` (no insert). Stale rows are kept for 3 days (`STALE_KEEP_MS`) so validators survive; manual **Refresh** marks rows stale (`expires_at = MIN(expires_at, now-1)`) instead of deleting them. At most 2 concurrent requests per host.

**Server scheduler.** `instrumentation.ts` starts `lib/scheduler.ts` in the Node runtime (not during build). Every 60 s (first tick after 15 s) it refreshes up to 24 due layers and, when the KEV snapshot is older than an hour, reloads the CISA catalog (`sources.next_fetch_at <= now`, or never scheduled and not fetched in 15 min). After each pull the next slot is set by `lib/fetch-schedule.ts`: half the median gap between the layer's last 12 posts, clamped to 10 min–4 h; ACLED 6 h, GDELT 30 min, Bluesky 15 min. Failures back off exponentially (capped at 12 h) and store the error. GDELT layers skipped during the 429 cooldown are deferred past it. When the scheduler is on, the browser polls `GET /api/state` every 2 min instead of POSTing refreshes; `GET /api/scheduler` reports `{enabled, running, lastTickAt, lastRun}`. In `pnpm dev` the scheduler keeps the module copies it started with — restart the dev server after editing fetch code. Disable with `CSMON_SCHEDULER=0`.

Rows past their keep window are purged on read. The Sources desk shows live entry count and bytes. Article extracts are stored in `extracts` (not TTL) and indexed in `items_fts`. `GET /api/state?q=` unions recent items with FTS hits. `GET/POST /api/reports`, `GET/POST /api/watchlists`, and `GET/POST /api/products` persist analyst work. Overlay images load through `GET /api/image?url=` so the page CSP can stay on this origin.

## Flow

1. Open Home. Load world/hazard/security RSS, tune GDELT queries, scrape a Bluesky/RSS desk, or load KEV.
2. Pick a desk. Filter topics, **Ireland** (or another place), RSS-only, vendors, stack, or a layer. **Tune** to edit the same fields, then save as a custom desk if you will reuse it.
3. Open a story. Compare desks in the dossier, translate if needed, jump similar coverage, walk back.

## Stack

- pnpm 12.5.1 (`packageManager` in `package.json`)
- Next.js 16 App Router (standalone output for Docker)
- Docker image Node **22.24.0** (`NODE_VERSION` in `Dockerfile`; 22.x LTS)
- SQLite via Node `node:sqlite` (`$CSMON_DATA_DIR/csmon.sqlite`, default `data/csmon.sqlite`)
- Bluesky public AppView
- RSS/Atom, HTML article extract (**Readability** + cheerio fallback, links/meta still from DOM)
- GDELT DOC 2.0 article JSON (`https://api.gdeltproject.org/api/v2/doc/doc`, tuned queries, no key)
- CISA KEV JSON catalog
- USGS earthquake GeoJSON
- Hazard RSS (NWS, Met Éireann, Met Office UK, NHC, GDACS) stored as items, not a live weather API
- NASA EONET natural events, Georgia Tech IODA internet outages
- FIRST EPSS scores, OSV.dev package advisories, CIRCL Vulnerability-Lookup sightings and feeder Atom (CERT-FR, CERT-Bund, NCSC-NL, Red Hat, Cisco, Siemens, GitHub advisories, OpenSSF malicious packages)
- Natural Earth 110m country polygons (`public/geo/countries.geojson`) on Leaflet maps
- MyMemory translation (public, no key)
- CycloneDX / SPDX SBOMs (`pnpm generate-sbom` → `sbom/`)

## Run

Local: `pnpm install && pnpm dev` (or `pnpm build && pnpm start`). Tests: `pnpm test` (Node test runner over `lib/**/*.test.ts`: golden headlines for the topic classifier, places, bylines, gazetteer, facets, connections, palette ranking, trail, view visits, and Feeds duplicate folding). Docker: `ubuntu:24.04` is the `ubuntu` service in `docker-compose.yml`; deploy with `bash scripts/build-docker.sh`. pnpm 12 `strictDepBuilds` needs `allowBuilds.esbuild: true` in `pnpm-workspace.yaml` and `pnpm install --allow-build=esbuild` in the Dockerfile, or the image install exits `ERR_PNPM_IGNORED_BUILDS`. **Proxmox (from scratch):** Community Scripts CT — curl `scripts/community-scripts/ct/csmon.sh` on the hypervisor (wizard + install + `update`; see `scripts/community-scripts/README.md` and `DOCKER.md`). **Existing guest:** `sudo scripts/proxmox-starter.sh install` / `update`. Update hard-resets the shallow clone to `origin/main` (`FETCH_HEAD`, not `git pull --ff-only`), stamps that commit into the image, builds before swapping the container, waits on `/api/health`, and keeps SQLite in `csmon-data`. A stale on-disk starter can be bypassed with `curl …/proxmox-starter.sh | sudo bash -s -- update`. LAN `:3000` via `CSMON_PUBLISH_IP=0.0.0.0` or those scripts. Override `CSMON_GIT_BRANCH` to follow a branch other than `main`.

**VM slots (production / pre-production).** `bash scripts/csmon-deploy.sh` opens an operator menu (or use subcommands: `pull-build`, `start`, `promote`, `rollback`). State lives in `.csmon-deploy/` (gitignored): production uses the repo checkout on port **3000**, pre-production clone on **3010**, both bound to all interfaces by default. **Promote** swaps application code only; live SQLite and `.env.local` stay in `.csmon-deploy/shared/` (see `deploy/manifest.sh`). Pre-production tests against a **snapshot** of production data. Runtime **docker** or **node** is selectable once and stored in state. Retention rules and ports are versioned under `deploy/` for reuse on other hosts.

## Security

Outbound fetches refuse private/loopback/link-local addresses, odd ports, and credentialed URLs; redirects are re-checked. Optional `CSMON_TOKEN` locks `/api/*` (health stays open). Security headers and a tight CSP ship from `next.config.ts`. Check the tree with `pnpm security:audit` and `pnpm security:outbound`, and a running loopback instance with `pnpm security:live`. Agent prompts for development, for what to keep, and for hardening are in `prompts/`. The hardening baseline is `prompts/hardening-rules.md`. Details: `SECURITY.md`.

## Updates

Options shows **version**, **git commit**, and **build date** (`GET /api/version`). **Application updates** calls `GET /api/update`: prefer **`CSMON_UPDATE_MANIFEST_URL`** (static JSON like `public/csmon-update.example.json` on your HTTPS site) or fall back to **`CSMON_UPDATE_REPO`** GitHub releases. Operators can save an allowed manifest URL in Options when `CSMON_UPDATE_MANIFEST_ALLOW_SUFFIX` matches. Apply on the host only: `bash scripts/update.sh` or `bash scripts/update.sh docker` (or set `CSMON_UPDATE_CHECK_URL=https://csmon.lof.ie` for `scripts/update.sh check`). The API never writes to the tree.

## Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `CSMON_DATA_DIR` | `./data` | SQLite directory |
| `CSMON_TOKEN` | unset | Shared secret for API + session cookie |
| `CSMON_SECURE_COOKIE` | unset | `1` adds `Secure` on the session cookie |
| `CSMON_UPDATE_REPO` | `womail/csmon` | GitHub repo when no manifest URL |
| `CSMON_UPDATE_MANIFEST_URL` | unset | HTTPS JSON manifest for private installs |
| `CSMON_UPDATE_MANIFEST_ALLOW_SUFFIX` | unset | Domain suffix for Options manifest override |
| `CSMON_ITEM_LIMIT` | `500` | Default SQL item cap when client omits `?itemLimit=` |
| `CSMON_REPORT_MODEL` | unset | Optional local model that rephrases a report synopsis. Recommended `qwen2.5:7b-instruct` |
| `CSMON_REPORT_MODEL_URL` | `http://127.0.0.1:11434/v1/chat/completions` | Loopback OpenAI-compatible chat URL. Other hosts are ignored |
| `CSMON_SCHEDULER` | on | `0` disables the server-side refresh scheduler (browser auto-refresh takes over) |

Copy `.env.example` to `.env.local`.

## Schema

### seed_users

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| handle | TEXT NOT NULL | |
| platform | TEXT NOT NULL | `bluesky` \| `rss` \| `web` |
| did | TEXT | |
| display_name | TEXT | |
| avatar_url | TEXT | |
| description | TEXT | |
| profile_url | TEXT NOT NULL | |
| last_scraped_at | INTEGER | unix ms |
| created_at | INTEGER NOT NULL | unix ms |

### sources

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| key | TEXT NOT NULL UNIQUE | |
| name | TEXT NOT NULL | |
| handle | TEXT | |
| url | TEXT NOT NULL | |
| feed_url | TEXT | |
| platform | TEXT NOT NULL | `bluesky` \| `rss` \| `web` |
| kind | TEXT NOT NULL | `account` \| `feed` \| `site` |
| description | TEXT | |
| avatar_url | TEXT | |
| color | TEXT NOT NULL | |
| enabled | INTEGER NOT NULL | 0/1 |
| last_fetched_at | INTEGER | |
| retention_days | INTEGER | Per-layer max item age; NULL uses Options default |
| created_at | INTEGER NOT NULL | |
| last_status | TEXT | `ok` \| `not_modified` \| `error` (`007_fetch_health`) |
| last_error | TEXT | last failure message, cleared on success (`007`) |
| fail_count | INTEGER NOT NULL DEFAULT 0 | consecutive failures, drives backoff (`007`) |
| next_fetch_at | INTEGER | unix ms, next scheduler slot; NULL = not yet scheduled (`007`) |
| last_added | INTEGER | new items created by the last pull (`007`) |
| category | TEXT | OPML folder path, pack, or user label; NULL falls back to the intel pack or origin (`009_source_category`) |
| source_type | TEXT | `wire` \| `outlet` \| `government` \| `cert` \| `vendor` \| `think_tank` \| `hazard_official` \| `blog` \| `aggregator` \| `social` \| `data`; NULL derives it from the catalog, platform, category, and host (`009`) |

Index `idx_sources_next_fetch ON sources(enabled, next_fetch_at)` (`007`).

### source_origins

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| source_id | INTEGER NOT NULL | FK sources |
| seed_user_id | INTEGER NOT NULL | FK seed_users |
| reason | TEXT NOT NULL | `self` \| `follow` \| `mention` \| `link` \| `intel` \| `explore` \| `gdelt` \| `acled`. Older rows may still say `reddit`; `011_drop_reddit` disables those layers |
| weight | INTEGER NOT NULL | |
| UNIQUE(source_id, seed_user_id, reason) | | |

### items

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| source_id | INTEGER NOT NULL | FK sources |
| external_id | TEXT NOT NULL | |
| title | TEXT NOT NULL | |
| summary | TEXT | |
| url | TEXT NOT NULL | |
| author | TEXT | |
| published_at | INTEGER | unix ms |
| tags | TEXT NOT NULL | JSON |
| topics | TEXT NOT NULL | JSON, `002` — scored topics and subtags (`cyber`, `war`, `weather`, `sports`, `soccer`, …); empty means the General family |
| locations | TEXT NOT NULL | JSON, `002` |
| fetched_at | INTEGER NOT NULL | |
| topics_locked | INTEGER NOT NULL DEFAULT 0 | 1 when the user set topics; re-ingest and re-score keep them (`008_topic_lock`) |
| classifier_version | INTEGER NOT NULL DEFAULT 0 | `CLASSIFIER_VERSION` that last scored the row; lower values are re-scored by the scheduler (`008`) |
| UNIQUE(source_id, external_id) | | |

Index `idx_items_classifier ON items(classifier_version, topics_locked)` (`008`). `author` holds the cleaned byline (people only, comma-separated) or NULL.

Page extract (if read) lives in `extracts`, not as extra columns here. Board state may include a truncated `extractText` plus mined `entities` / `iocs`.

### extracts

Persisted Read-in-place copy (`006_evidence`).

| column | type | notes |
| --- | --- | --- |
| item_id | INTEGER PK | FK items ON DELETE CASCADE |
| url | TEXT NOT NULL | |
| title | TEXT | |
| description | TEXT | |
| body | TEXT NOT NULL | paragraphs joined |
| quotes | TEXT NOT NULL | JSON |
| language | TEXT | |
| cves | TEXT NOT NULL | JSON |
| extracted_at | INTEGER NOT NULL | unix ms |

### items_fts

FTS5 virtual table (`title`, `summary`, `body`). `rowid` = `items.id`. Rebuilt on ingest and when an extract is saved.

### entities

Named things mined on ingest / extract (`006_evidence`).

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| kind | TEXT NOT NULL | `person` \| `org` \| `place` \| `vendor` \| `cve` \| `ioc` |
| key | TEXT NOT NULL | normalized |
| label | TEXT NOT NULL | |
| extra | TEXT | JSON: `{orgKind, country}` for organisations, `{role}` for people (`"byline"` for authors) |
| first_seen | INTEGER NOT NULL | |
| last_seen | INTEGER NOT NULL | |
| UNIQUE(kind, key) | | |

### item_entities

| column | type | notes |
| --- | --- | --- |
| item_id | INTEGER NOT NULL | FK items |
| entity_id | INTEGER NOT NULL | FK entities |
| PRIMARY KEY(item_id, entity_id) | | |

### watchlists

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| name | TEXT NOT NULL | |
| query | TEXT NOT NULL | typed search line |
| notify_url | TEXT | optional public ntfy POST URL |
| desk | TEXT | desk to reopen |
| created_at | INTEGER NOT NULL | |
| last_hit_at | INTEGER | |
| last_ack_at | INTEGER | |

### watch_hits

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| watchlist_id | INTEGER NOT NULL | FK watchlists |
| item_id | INTEGER NOT NULL | FK items |
| hit_at | INTEGER NOT NULL | |
| UNIQUE(watchlist_id, item_id) | | |

### reports / report_stories

Compiled briefings (`006_evidence`). Browser `csmon.reports` is a cache; `GET/POST /api/reports` is source of truth.

| reports column | type | notes |
| --- | --- | --- |
| id | TEXT PK | |
| title | TEXT NOT NULL | |
| status | TEXT NOT NULL | `open` \| `archived` |
| synopsis | TEXT | sourced introduction to the elements in the report (`012_report_synopsis`) |
| created_at | INTEGER NOT NULL | |
| updated_at | INTEGER NOT NULL | |

| report_stories column | type | notes |
| --- | --- | --- |
| id | TEXT PK | `{reportId}:{storyId}` |
| report_id | TEXT NOT NULL | FK reports |
| item_id | INTEGER | first board item, for purge protection |
| position | INTEGER NOT NULL | |
| snapshot | TEXT NOT NULL | JSON ReportStory |
| created_at | INTEGER NOT NULL | |

### kev

CISA Known Exploited Vulnerabilities snapshot (`003_kev`).

| column | type | notes |
| --- | --- | --- |
| cve_id | TEXT PK | |
| vendor | TEXT NOT NULL | |
| product | TEXT NOT NULL | |
| name | TEXT NOT NULL | |
| description | TEXT | |
| date_added | INTEGER | unix ms |
| due_date | INTEGER | unix ms, CISA BOD 22-01 date |
| ransomware | INTEGER | 0/1 known campaign use |
| required_action | TEXT | |
| notes | TEXT | |
| fetched_at | INTEGER NOT NULL | |

### fetch_cache

TTL body cache for outbound RSS, JSON, KEV, HTML, and translations (`004_fetch_cache`).

| column | type | notes |
| --- | --- | --- |
| cache_key | TEXT PK | e.g. `rss:https://…`, `kev:catalog`, `translate:en:es:…` |
| kind | TEXT NOT NULL | `rss` \| `json` \| `kev` \| `html` \| `translate` \| `live` |
| body | TEXT NOT NULL | raw response |
| fetched_at | INTEGER NOT NULL | unix ms |
| expires_at | INTEGER NOT NULL | unix ms; stale rows kept 3 days for revalidation |
| etag | TEXT | response `ETag`, sent as `If-None-Match` (`007_fetch_health`) |
| last_modified | TEXT | response `Last-Modified`, sent as `If-Modified-Since` (`007`) |

### app_settings

Key/value server flags (`010_app_logs`).

| column | type | notes |
| --- | --- | --- |
| key | TEXT PK | `logging` |
| value | TEXT NOT NULL | `on` or `off`; missing means off |

### app_logs

Opt-in diagnostic rows (`010_app_logs`). Written only while `logging=on`.

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| at | INTEGER NOT NULL | unix ms |
| level | TEXT NOT NULL | `info` \| `warn` \| `error` |
| scope | TEXT NOT NULL | `refresh` \| `scheduler` \| `catalog` \| `intel` \| `classifier` \| `logging` |
| message | TEXT NOT NULL | |
| detail | TEXT | JSON extras |

Index `idx_app_logs_at ON app_logs(at DESC)`. Cap 2,000 rows (oldest deleted).

### product_watch

| column | type | notes |
| --- | --- | --- |
| id | INTEGER PK | |
| name | TEXT NOT NULL UNIQUE COLLATE NOCASE | Free-text product the operator typed. Cap 40. |
| created_at | INTEGER NOT NULL | unix ms |

Saved filters, user desks, language options, and triage stay in `localStorage`. USGS points are fetched live (JSON cache 30m) and not persisted as rows. `CSMON_DATA_DIR` only moves the SQLite file.

## Migrations

- `001_init` — users, sources, origins, items
- `002_topics_locations` — `items.topics`, `items.locations` (skipped if columns already exist)
- `003_kev` — `kev` catalog table
- `004_fetch_cache` — `fetch_cache` TTL table
- `005_source_retention` — `sources.retention_days`
- `006_evidence` — extracts, FTS5, entities, watchlists, reports
- `007_fetch_health` — `fetch_cache.etag`, `fetch_cache.last_modified`; `sources.last_status`, `last_error`, `fail_count`, `next_fetch_at`, `last_added`; index `idx_sources_next_fetch`. Columns are added with `ADD COLUMN` only when missing (`ensureFetchHealthColumns` also runs on every start once 007 is recorded)
- `008_topic_lock` — `items.topics_locked`, `items.classifier_version`; index `idx_items_classifier`. Columns are added only when missing (`ensureTopicLockColumns`)
- `009_source_category` — `sources.category`, `sources.source_type`. On every start an idempotent backfill moves known OPML folder names from `description` into `category` (`ensureSourceCategoryColumns`)
- `010_app_logs` — `app_settings` (`logging` on/off) and `app_logs` (diagnostic rows, index `idx_app_logs_at`)
- `011_drop_reddit` — disables layers whose key is `rss:reddit:combined`, whose handle is `reddit`, or whose feed or page URL is a Reddit address. Stored items are kept
- `012_report_synopsis` — `reports.synopsis` (sourced introduction). Column is added only when missing
- `013_product_watch` — `product_watch` names for the Product watch desk
