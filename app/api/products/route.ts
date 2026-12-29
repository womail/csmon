import { fail, gate, jsonOk, readJson } from "@/lib/guard";
import { addProductWatch, deleteProductWatch, listProductWatch } from "@/lib/product-watch-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const blocked = gate(request, "products", 40);
  if (blocked) return blocked;
  return jsonOk({ products: listProductWatch() });
}

export async function POST(request: Request) {
  const blocked = gate(request, "products-write", 20);
  if (blocked) return blocked;
  try {
    const body = await readJson<{ name?: string; delete?: number }>(request);
    if (typeof body.delete === "number" && body.delete > 0) {
      deleteProductWatch(body.delete);
      return jsonOk({ products: listProductWatch() });
    }
    addProductWatch(body.name ?? "");
    return jsonOk({ products: listProductWatch() });
  } catch (error) {
    return fail(error, "Could not update product watch");
  }
}
