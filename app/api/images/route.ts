import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

// Trakt requires images to be cached by the app instead of hotlinked.
const CACHE_DIR = path.join(process.cwd(), ".cache", "posters");

export async function GET(req: NextRequest) {
  let url: URL;
  try {
    url = new URL(req.nextUrl.searchParams.get("src") ?? "");
  } catch {
    return new NextResponse("Bad image URL", { status: 400 });
  }
  // Only proxy Trakt's image hosts, so this can't be used to fetch other sites.
  if (url.protocol !== "https:" || !url.hostname.endsWith(".trakt.tv")) {
    return new NextResponse("Image host not allowed", { status: 400 });
  }

  const file = path.join(CACHE_DIR, createHash("sha256").update(url.href).digest("hex") + ".webp");
  let body = await readFile(file).catch(() => null);

  if (!body) {
    const res = await fetch(url, { cache: "no-store", redirect: "error" }).catch(() => null);
    if (!res?.ok || !res.headers.get("content-type")?.startsWith("image/")) {
      // Titles without artwork get the site's own placeholder instead of a broken image.
      return url.pathname.includes("poster")
        ? NextResponse.redirect(new URL("/poster-placeholder.svg", req.url))
        : new NextResponse("Image not available", { status: 404 });
    }
    body = Buffer.from(await res.arrayBuffer());
    // A read-only filesystem only costs us the server cache, not the image.
    await mkdir(CACHE_DIR, { recursive: true })
      .then(() => writeFile(file, body!))
      .catch(() => {});
  }

  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
