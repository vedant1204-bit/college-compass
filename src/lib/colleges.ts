import { colleges } from "@/lib/data/colleges";
import { College, CollegeListingResponse, ListingFilters } from "@/lib/types";

const DEFAULT_PAGE_SIZE = 6;

function normalizeFilters(filters: ListingFilters): Required<ListingFilters> {
  return {
    query: filters.query?.trim() ?? "",
    location: filters.location?.trim() ?? "",
    minRating: filters.minRating ?? 0,
    maxFees: filters.maxFees ?? Number.MAX_SAFE_INTEGER,
    page: filters.page && filters.page > 0 ? filters.page : 1,
    pageSize: filters.pageSize && filters.pageSize > 0 ? filters.pageSize : DEFAULT_PAGE_SIZE,
    sortBy: filters.sortBy ?? "relevance",
  };
}

function sortColleges(items: College[], sortBy: Required<ListingFilters>["sortBy"]): College[] {
  if (sortBy === "rating_desc") {
    return [...items].sort((a, b) => b.rating - a.rating);
  }

  if (sortBy === "fees_asc") {
    return [...items].sort((a, b) => a.feesAnnual - b.feesAnnual);
  }

  if (sortBy === "fees_desc") {
    return [...items].sort((a, b) => b.feesAnnual - a.feesAnnual);
  }

  return items;
}

export function getLocations(): string[] {
  return [...new Set(colleges.map((college) => college.location))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function listColleges(filters: ListingFilters): CollegeListingResponse {
  const normalized = normalizeFilters(filters);

  const filtered = colleges.filter((college) => {
    const searchTarget = `${college.name} ${college.location} ${college.state}`.toLowerCase();
    const queryMatch = normalized.query
      ? searchTarget.includes(normalized.query.toLowerCase())
      : true;
    const locationMatch = normalized.location
      ? college.location.toLowerCase() === normalized.location.toLowerCase()
      : true;
    const ratingMatch = college.rating >= normalized.minRating;
    const feeMatch = college.feesAnnual <= normalized.maxFees;

    return queryMatch && locationMatch && ratingMatch && feeMatch;
  });

  const sorted = sortColleges(filtered, normalized.sortBy);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / normalized.pageSize));
  const page = Math.min(normalized.page, totalPages);
  const start = (page - 1) * normalized.pageSize;
  const end = start + normalized.pageSize;
  const items = sorted.slice(start, end);

  return {
    items,
    page,
    pageSize: normalized.pageSize,
    total,
    totalPages,
    locations: getLocations(),
  };
}

export function getCollegeById(id: string): College | undefined {
  return colleges.find((college) => college.id === id);
}

export function compareColleges(ids: string[]): College[] {
  const idSet = new Set(ids.slice(0, 3));
  return colleges.filter((college) => idSet.has(college.id));
}
