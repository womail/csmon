import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyItem } from "../classify";
import {
  applyCirclCves,
  circlAgreement,
  circlAgreementLabel,
  circlVulnId,
  cveIdsFromCirclRecord,
  isCirclFeedUrl,
  parseSightingList,
  plainFeedText,
} from "../circl";

test("CIRCL advisory records yield exact CVE fields only", () => {
  const ids = cveIdsFromCirclRecord({
    cves: [{ name: "CVE-2026-131530", url: "https://www.cve.org/CVERecord?id=CVE-2026-131530" }],
    summary: "Also mentions CVE-2010-0001 in passing.",
    vulnerabilities: [{ cve: "CVE-2026-89078" }],
    aliases: ["CVE-2026-14783", "not-a-cve"],
    "vulnerability-lookup:linked": { github: [{ cve: "CVE-1999-0001" }] },
  });
  assert.deepEqual(ids, ["CVE-2026-131530", "CVE-2026-89078", "CVE-2026-14783"]);
});

test("resolved CVEs are written onto the title so stories can cluster", () => {
  const next = applyCirclCves(
    { title: "RHSA-2026:1 — ruby security update", summary: "Heap overflow in the regexp compiler." },
    ["cve-2026-89078", "CVE-2026-89078", "CVE-2010-0001"],
  );
  assert.match(next.title, /^CVE-2026-89078, CVE-2010-0001 — RHSA/);
  assert.match(next.summary ?? "", /CVE-2026-89078, CVE-2010-0001/);
  const kept = applyCirclCves({ title: "Patch CVE-2026-89078", summary: null }, ["CVE-2026-89078"]);
  assert.equal(kept.title, "Patch CVE-2026-89078");
});

test("sighting counts line up with the loaded KEV catalog", () => {
  assert.equal(circlAgreement(2, true), "both-exploited");
  assert.equal(circlAgreement(1, false), "sighting-only");
  assert.equal(circlAgreement(0, true), "kev-only");
  assert.equal(circlAgreement(0, false), "unmarked");
  assert.match(circlAgreementLabel("both-exploited"), /both record exploitation/);
  const page = parseSightingList({
    metadata: { count: 4, page: 1, per_page: 1 },
    data: [
      {
        type: "exploited",
        source: "https://example.com/writeup",
        content: "Seen in the wild.",
        creation_timestamp: "2026-12-01T00:00:00Z",
      },
    ],
  });
  assert.equal(page.count, 4);
  assert.equal(page.rows[0]?.created, "2026-12-01");
  assert.equal(page.rows[0]?.source, "https://example.com/writeup");
});

test("permalinks and Atom titles from CIRCL", () => {
  assert.equal(circlVulnId("https://vulnerability.circl.lu/vuln/rhsa-2026:102909"), "rhsa-2026:102909");
  assert.equal(circlVulnId("https://example.com/vuln/CVE-2024-3094"), null);
  assert.equal(isCirclFeedUrl("https://vulnerability.circl.lu/recent/github.atom?per_page=20"), true);
  assert.equal(
    plainFeedText('certfr — &lt;span class="x"&gt;[Update]&lt;/span&gt; Microsoft'),
    "certfr — [Update] Microsoft",
  );
});

test("a CIRCL feeder is classified as cyber even when the title is not English", () => {
  const got = classifyItem("Mehrere Schwachstellen in Net-SNMP", null, {
    feedUrl: "https://vulnerability.circl.lu/recent/csaf_certbund.atom?per_page=20",
  });
  assert.ok(got.topics.includes("cyber"));
});
