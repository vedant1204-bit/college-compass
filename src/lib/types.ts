export type Course = {
  name: string;
  duration: string;
  feesPerYear: number;
  seats: number;
};

export type PlacementStats = {
  averagePackageLpa: number;
  highestPackageLpa: number;
  placementRate: number;
  topRecruiters: string[];
};

export type Review = {
  id: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
};

export type College = {
  id: string;
  name: string;
  location: string;
  state: string;
  feesAnnual: number;
  rating: number;
  overview: string;
  examsAccepted: string[];
  courses: Course[];
  placements: PlacementStats;
  reviews: Review[];
};

export type ListingFilters = {
  query?: string;
  location?: string;
  minRating?: number;
  maxFees?: number;
  page?: number;
  pageSize?: number;
  sortBy?: "relevance" | "rating_desc" | "fees_asc" | "fees_desc";
};

export type CollegeListingResponse = {
  items: College[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  locations: string[];
};

export type PredictorBand = "safe" | "target" | "reach";

export type PredictorRecommendation = {
  college: College;
  fitBand: PredictorBand;
  estimatedCutoffRank: number;
  recommendationScore: number;
  reason: string;
};

export type PredictorResponse = {
  exam: string;
  rank: number;
  totalMatches: number;
  items: PredictorRecommendation[];
};
