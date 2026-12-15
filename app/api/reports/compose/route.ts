import { fail, gate, jsonOk, readJson } from "@/lib/guard";
import { composeReport } from "@/lib/report-compose";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = gate(request, "reports-compose", 8);
  if (blocked) return blocked;
  try {
    const body = await readJson<unknown>(request, 32_000);
    return jsonOk(await composeReport(body));
  } catch (error) {
    return fail(error, "Could not make the report");
  }
}
