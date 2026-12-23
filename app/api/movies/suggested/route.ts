import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { getSuggestions } from "@/lib/suggest";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  const type = req.nextUrl.searchParams.get("type");
  return NextResponse.json(
    await getSuggestions(session?.user?.id, {
      type: type === "movie" || type === "series" ? type : undefined,
      log: req.nextUrl.searchParams.get("mode") === "log",
    })
  );
}
