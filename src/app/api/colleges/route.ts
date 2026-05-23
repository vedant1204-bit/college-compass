import { listColleges } from "@/lib/colleges";
import { ListingFilters } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const listingSchema = z.object({
  query: z.string().optional(),
  location: z.string().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxFees: z.coerce.number().positive().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(20).optional(),
  sortBy: z.enum(["relevance", "rating_desc", "fees_asc", "fees_desc"]).optional(),
});

export async function GET(request: NextRequest) {
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = listingSchema.safeParse(query);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const filters: ListingFilters = parsed.data;
  const result = listColleges(filters);
  return NextResponse.json(result);
}
