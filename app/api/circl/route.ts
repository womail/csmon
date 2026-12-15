import { fetchCirclBrief } from "@/lib/circl-fetch";
import { fail, gate, jsonOk } from "@/lib/guard";
import { mapPool } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = gate(request, "circl", 30);
  if (blocked) return blocked;
  const list = new URL(request.url).searchParams.get("cves") ?? "";
  const ids = [...new Set(list.split(",").map((id) => id.trim()).filter(Boolean))].slice(0, 4);
  if (!ids.length) return fail(new Error("Missing cves"), "Pass ?cves=CVE-1,CVE-2", 400);
  try {
    const rows = await mapPool(ids, 2, (id) => fetchCirclBrief(id).catch(() => null));
    return jsonOk({ entries: rows.filter(Boolean) });
  } catch (error) {
    return fail(error, "CIRCL lookup failed");
  }
}
