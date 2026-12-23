import { NextRequest, NextResponse } from "next/server";
import { searchMovies } from "@/lib/trakt";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  const page = Number(req.nextUrl.searchParams.get("page") ?? "1");
  const type = req.nextUrl.searchParams.get("type") as "movie" | "series" | undefined;

  if (!q || q.trim().length === 0) {
    return NextResponse.json({ Response: "False", Error: "Missing query" }, { status: 400 });
  }

  try {
    const data = await searchMovies(q.trim(), page, type || undefined);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { Response: "False", Error: err.message ?? "Trakt request failed" },
      { status: 500 }
    );
  }
}
