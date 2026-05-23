import { colleges } from "@/lib/data/colleges";
import { PredictorBand, PredictorRecommendation, PredictorResponse } from "@/lib/types";

const DEFAULT_EXAM_MAX_RANK = 100000;

const EXAM_RANK_PROFILES: Record<string, number> = {
  "JEE Advanced": 25000,
  "JEE Main": 220000,
  GATE: 6000,
  BITSAT: 400,
  UGEE: 12000,
  WBJEE: 30000,
  "MHT CET": 120000,
  MET: 25000,
  VITEEE: 120000,
  SRMJEEE: 90000,
  KCET: 120000,
  COMEDK: 90000,
  AEEE: 60000,
  PESSAT: 20000,
  PGEE: 12000,
  "Class 12 Merit": 100,
};

function getExamMaxRank(exam: string): number {
  return EXAM_RANK_PROFILES[exam] ?? DEFAULT_EXAM_MAX_RANK;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function calculateEstimatedCutoffRank(exam: string, collegeRating: number, avgPackage: number): number {
  const maxRank = getExamMaxRank(exam);
  const ratingScore = (collegeRating / 5) * 70;
  const packageScore = clamp((avgPackage / 30) * 30, 0, 30);
  const qualityScore = ratingScore + packageScore;

  // Better colleges are generally more competitive and therefore have lower rank cutoffs.
  const cutoffPercent = 72 - qualityScore * 0.62;
  return Math.max(1, Math.round((maxRank * cutoffPercent) / 100));
}

function getFitBand(rank: number, cutoff: number): PredictorBand | null {
  if (rank <= cutoff * 0.75) {
    return "safe";
  }
  if (rank <= cutoff) {
    return "target";
  }
  if (rank <= cutoff * 1.2) {
    return "reach";
  }
  return null;
}

function buildReason(band: PredictorBand, rank: number, cutoff: number): string {
  const roundedCutoff = Math.round(cutoff);
  if (band === "safe") {
    return `Your rank ${rank} is stronger than the estimated cutoff around ${roundedCutoff}.`;
  }
  if (band === "target") {
    return `Your rank ${rank} is close to the estimated cutoff around ${roundedCutoff}.`;
  }
  return `Your rank ${rank} is slightly above the estimated cutoff around ${roundedCutoff}.`;
}

function scoreRecommendation(
  band: PredictorBand,
  rank: number,
  cutoff: number,
  rating: number,
  avgPackage: number,
  feesAnnual: number,
): number {
  const distance = Math.abs(rank - cutoff) / Math.max(cutoff, 1);
  const distanceScore = clamp(100 - distance * 100, 0, 100);
  const ratingScore = (rating / 5) * 100;
  const packageScore = clamp((avgPackage / 30) * 100, 0, 100);
  const feeScore = clamp(100 - (feesAnnual / 600000) * 100, 0, 100);
  const bandBonus = band === "safe" ? 12 : band === "target" ? 8 : 4;

  return Number(
    (
      distanceScore * 0.42 +
      ratingScore * 0.28 +
      packageScore * 0.2 +
      feeScore * 0.1 +
      bandBonus
    ).toFixed(2),
  );
}

export function getSupportedExams(): string[] {
  const exams = new Set<string>();
  colleges.forEach((college) => {
    college.examsAccepted.forEach((exam) => exams.add(exam));
  });
  return [...exams].sort((a, b) => a.localeCompare(b));
}

export function predictCollegesByRank(exam: string, rank: number, limit = 8): PredictorResponse {
  const supportedExams = getSupportedExams();
  const normalizedExam = supportedExams.find((supportedExam) => supportedExam === exam);

  if (!normalizedExam) {
    return {
      exam,
      rank,
      totalMatches: 0,
      items: [],
    };
  }

  const recommendations: PredictorRecommendation[] = colleges
    .filter((college) => college.examsAccepted.includes(normalizedExam))
    .map((college) => {
      const estimatedCutoffRank = calculateEstimatedCutoffRank(
        normalizedExam,
        college.rating,
        college.placements.averagePackageLpa,
      );
      const fitBand = getFitBand(rank, estimatedCutoffRank);

      if (!fitBand) {
        return null;
      }

      const recommendationScore = scoreRecommendation(
        fitBand,
        rank,
        estimatedCutoffRank,
        college.rating,
        college.placements.averagePackageLpa,
        college.feesAnnual,
      );

      return {
        college,
        fitBand,
        estimatedCutoffRank,
        recommendationScore,
        reason: buildReason(fitBand, rank, estimatedCutoffRank),
      };
    })
    .filter((item): item is PredictorRecommendation => Boolean(item))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit);

  return {
    exam: normalizedExam,
    rank,
    totalMatches: recommendations.length,
    items: recommendations,
  };
}
