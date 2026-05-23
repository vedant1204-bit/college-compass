import { getSupportedExams, predictCollegesByRank } from "@/lib/predictor";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const predictorSchema = z.object({
  exam: z.string().min(1),
  rank: z.coerce.number().int().positive().max(1_000_000),
  limit: z.coerce.number().int().positive().max(12).optional(),
});

export async function GET(request: NextRequest) {
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = predictorSchema.safeParse(query);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid predictor query",
        supportedExams: getSupportedExams(),
      },
      { status: 400 },
    );
  }

  const { exam, rank, limit } = parsed.data;
  const result = predictCollegesByRank(exam, rank, limit ?? 8);

  return NextResponse.json({
    ...result,
    supportedExams: getSupportedExams(),
  });
}
