"use client";

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CollegeCard } from "@/components/college-card";
import { CollegeCardSkeleton } from "@/components/college-card-skeleton";
import { CompareTray } from "@/components/compare-tray";
import { CollegeListingResponse } from "@/lib/types";
import { useCompareStore } from "@/store/compare-store";

function buildApiUrl(searchParams: URLSearchParams) {
  const base = "/api/colleges";
  const query = searchParams.toString();
  return query ? `${base}?${query}` : base;
}

function useDebouncedValue(value: string, delay = 350): string {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

function getPageSize(value: string | null): number {
  const numeric = Number(value ?? "6");
  return numeric > 0 ? numeric : 6;
}

type ActiveFilter = {
  key: string;
  label: string;
  value: string;
};

export function CollegeSearchClient() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlParams = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);

  const selectedCollegeIds = useCompareStore((state) => state.selectedCollegeIds);
  const toggleCompareCollege = useCompareStore((state) => state.toggleCollege);

  const [queryInput, setQueryInput] = useState(urlParams.get("query") ?? "");
  const debouncedQuery = useDebouncedValue(queryInput);

  useEffect(() => {
    const currentQuery = urlParams.get("query") ?? "";
    if (currentQuery === debouncedQuery) {
      return;
    }

    const nextParams = new URLSearchParams(urlParams.toString());
    if (debouncedQuery) {
      nextParams.set("query", debouncedQuery);
    } else {
      nextParams.delete("query");
    }
    nextParams.set("page", "1");
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }, [debouncedQuery, pathname, router, urlParams]);

  const apiUrl = buildApiUrl(urlParams);
  const queryKey = ["college-listing", apiUrl];
  const { data, isLoading, isError, isFetching, refetch } = useQuery<CollegeListingResponse>({
    queryKey,
    queryFn: async () => {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error("Could not fetch colleges");
      }
      return response.json() as Promise<CollegeListingResponse>;
    },
    placeholderData: keepPreviousData,
  });

  const selectedLocation = urlParams.get("location") ?? "";
  const selectedSort = urlParams.get("sortBy") ?? "relevance";
  const selectedRating = urlParams.get("minRating") ?? "";
  const selectedMaxFees = urlParams.get("maxFees") ?? "";
  const page = Number(urlParams.get("page") ?? "1");
  const pageSize = getPageSize(urlParams.get("pageSize"));

  useEffect(() => {
    if (!data || data.page >= data.totalPages) {
      return;
    }

    const nextParams = new URLSearchParams(urlParams.toString());
    nextParams.set("page", String(data.page + 1));
    nextParams.set("pageSize", String(pageSize));
    const nextApiUrl = buildApiUrl(nextParams);

    queryClient.prefetchQuery({
      queryKey: ["college-listing", nextApiUrl],
      queryFn: async () => {
        const response = await fetch(nextApiUrl);
        if (!response.ok) {
          throw new Error("Could not fetch colleges");
        }
        return response.json() as Promise<CollegeListingResponse>;
      },
    });
  }, [data, pageSize, queryClient, urlParams]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(urlParams.toString());
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set("page", "1");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(urlParams.toString());
    next.set("page", String(nextPage));
    next.set("pageSize", String(pageSize));
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function clearAllFilters() {
    setQueryInput("");
    router.push("/colleges", { scroll: false });
  }

  function removeFilter(key: string) {
    if (key === "query") {
      setQueryInput("");
      updateParam("query", "");
      return;
    }
    updateParam(key, "");
  }

  const activeFilters: ActiveFilter[] = [];
  if (debouncedQuery) {
    activeFilters.push({ key: "query", label: "Search", value: debouncedQuery });
  }
  if (selectedLocation) {
    activeFilters.push({ key: "location", label: "Location", value: selectedLocation });
  }
  if (selectedRating) {
    activeFilters.push({ key: "minRating", label: "Min rating", value: `${selectedRating}+` });
  }
  if (selectedMaxFees) {
    activeFilters.push({ key: "maxFees", label: "Max fees", value: `INR ${selectedMaxFees}` });
  }

  const compareHref =
    selectedCollegeIds.length >= 2 ? `/compare?ids=${selectedCollegeIds.join(",")}` : "/compare";

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Find your best-fit college</h1>
            <p className="mt-1 text-sm text-slate-600">
              Search by name or city, apply filters, and compare your shortlist.
            </p>
          </div>
          <div className="text-sm text-slate-600">
            {data ? `${data.total} results` : "Discover top colleges"}
            {isFetching && <span className="ml-2 text-slate-500">Updating...</span>}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Search college or city"
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
            aria-label="Search colleges"
          />
          <select
            value={selectedLocation}
            onChange={(event) => updateParam("location", event.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            <option value="">All locations</option>
            {data?.locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
          <select
            value={selectedRating}
            onChange={(event) => updateParam("minRating", event.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            <option value="">Any rating</option>
            <option value="4">4.0+</option>
            <option value="4.3">4.3+</option>
            <option value="4.5">4.5+</option>
          </select>
          <select
            value={selectedMaxFees}
            onChange={(event) => updateParam("maxFees", event.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            <option value="">Any annual fees</option>
            <option value="150000">Up to 1.5L</option>
            <option value="250000">Up to 2.5L</option>
            <option value="400000">Up to 4L</option>
          </select>
          <select
            value={selectedSort}
            onChange={(event) => updateParam("sortBy", event.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="rating_desc">Sort: Rating high to low</option>
            <option value="fees_asc">Sort: Fees low to high</option>
            <option value="fees_desc">Sort: Fees high to low</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {activeFilters.length > 0 &&
            activeFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => removeFilter(filter.key)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100"
              >
                {filter.label}: {filter.value} x
              </button>
            ))}
          <button
            onClick={clearAllFilters}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
          >
            Reset filters
          </button>
          <Link
            href={compareHref}
            className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
          >
            Compare selected ({selectedCollegeIds.length}/3)
          </Link>
        </div>
      </div>

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>Failed to load colleges. Please retry.</p>
          <button
            onClick={() => refetch()}
            className="mt-2 rounded border border-red-300 bg-white px-3 py-1.5 text-sm hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && !data && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <CollegeCardSkeleton key={`skeleton-${index}`} />
          ))}
        </div>
      )}

      {!isLoading && data && data.items.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
          No colleges match these filters. Try removing one filter at a time.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {data?.items.map((college) => (
          <CollegeCard
            key={college.id}
            college={college}
            onToggleCompare={(id) => toggleCompareCollege(id)}
            selectedForCompare={selectedCollegeIds.includes(college.id)}
            compareDisabled={!selectedCollegeIds.includes(college.id) && selectedCollegeIds.length >= 3}
          />
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-3 flex flex-col gap-3 rounded border border-slate-200 bg-white p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            Page {data.page} of {data.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-45"
            >
              Previous
            </button>
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= data.totalPages}
              className="rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <CompareTray />
    </section>
  );
}
