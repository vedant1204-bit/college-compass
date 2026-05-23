import { compareColleges } from "@/lib/colleges";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const compareSchema = z.object({
  ids: z.string().min(1),
});

export async function GET(request: NextRequest) {
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = compareSchema.safeParse(query);

  if (!parsed.success) {
    return NextResponse.json({ error: "ids query parameter is required" }, { status: 400 });
  }

  const ids = parsed.data.ids
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const colleges = compareColleges(ids);
  return NextResponse.json({ items: colleges });
}
