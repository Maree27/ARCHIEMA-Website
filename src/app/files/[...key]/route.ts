import path from "node:path";
import { MIME_BY_EXT, readStoredFile } from "@/lib/storage";

export async function GET(_req: Request, ctx: RouteContext<"/files/[...key]">) {
  const { key } = await ctx.params;
  const joined = key.map(decodeURIComponent).join("/");
  try {
    const data = await readStoredFile(joined);
    const type = MIME_BY_EXT[path.extname(joined).toLowerCase()] ?? "application/octet-stream";
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(data.length),
        // Keys are unique per upload, so files can be cached for a long time.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // Uploaded SVGs must never run scripts.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        ...(type === "application/pdf" || type === "application/zip"
          ? { "Content-Disposition": `inline; filename="${path.basename(joined).replace(/^\d+-[a-f0-9]+-/, "")}"` }
          : {}),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
