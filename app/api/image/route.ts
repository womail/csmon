import { NextResponse } from "next/server";
import { fail, gate } from "@/lib/guard";
import { parsePublicHttpUrl } from "@/lib/public-url";
import { fetchOutbound } from "@/lib/safe-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 2_000_000;

async function readBytes(res: Response, maxBytes: number) {
  const reader = res.body?.getReader();
  if (!reader) {
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > maxBytes) throw new Error("Response too large");
    return buf;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) throw new Error("Response too large");
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function GET(request: Request) {
  const blocked = gate(request, "image", 60);
  if (blocked) return blocked;
  const url = new URL(request.url).searchParams.get("url");
  if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });
  try {
    parsePublicHttpUrl(url);
    const res = await fetchOutbound(url, {
      timeoutMs: 8000,
      maxBytes: MAX_IMAGE_BYTES,
      headers: { Accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
    });
    if (!res.ok) throw new Error("Could not load image");
    const type = (res.headers.get("content-type") || "").split(";")[0]!.trim().toLowerCase();
    if (!type.startsWith("image/") || type === "image/svg+xml") {
      throw new Error("That address is not an image");
    }
    const bytes = await readBytes(res, MAX_IMAGE_BYTES);
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return fail(error, "Could not load image");
  }
}
