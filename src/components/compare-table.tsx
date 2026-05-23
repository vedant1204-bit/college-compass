"use client";

import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { College } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { useAuthStore } from "@/store/auth-store";
import { useSavedStore } from "@/store/saved-store";
import { useCompareStore } from "@/store/compare-store";

type CompareResponse = {
  items: College[];
};

function buildComparePath(pathname: string, searchParams: URLSearchParams, ids: string[]) {
  const nextSearchParams = new URLSearchParams(searchParams.toString());
  if (ids.length > 0) {
    nextSearchParams.set("ids", ids.join(","));
  } else {
    nextSearchParams.delete("ids");
  }
  const queryString = nextSearchParams.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

export function CompareTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const saveComparison = useSavedStore((state) => state.saveComparison);

  const selectedCollegeIds = useCompareStore((state) => state.selectedCollegeIds);
  const setSelectedCollegeIds = useCompareStore((state) => state.setSelectedCollegeIds);
  const removeCollege = useCompareStore((state) => state.removeCollege);
  const clear = useCompareStore((state) => state.clear);

  const idsFromQuery = useMemo(
    () =>
      (searchParams.get("ids") ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3),
    [searchParams],
  );

  useEffect(() => {
    if (idsFromQuery.length > 0) {
      setSelectedCollegeIds(idsFromQuery);
    }
  }, [idsFromQuery, setSelectedCollegeIds]);

  const effectiveIds = idsFromQuery.length > 0 ? idsFromQuery : selectedCollegeIds;
  const canCompare = effectiveIds.length >= 2;
  const queryKey = ["compare", effectiveIds.join(",")];

  const { data, isLoading, isError, refetch, isFetching } = useQuery<CompareResponse>({
    queryKey,
    queryFn: async () => {
      const response = await fetch(`/api/compare?ids=${effectiveIds.join(",")}`);
      if (!response.ok) {
        throw new Error("Failed to fetch comparison");
      }
      return response.json() as Promise<CompareResponse>;
    },
    enabled: canCompare,
  });

  function removeCollegeAndSync(collegeId: string) {
    const nextIds = effectiveIds.filter((id) => id !== collegeId);
    removeCollege(collegeId);
    router.replace(buildComparePath(pathname, searchParams, nextIds), { scroll: false });
  }

  function clearComparison() {
    clear();
    router.replace(pathname, { scroll: false });
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Compare colleges</h1>
          <p className="mt-1 text-sm text-slate-600">
            Side-by-side comparison for fees, ratings, placements, and location.
          </p>
        </div>
        {effectiveIds.length > 0 && (
          <button
            onClick={clearComparison}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
          >
            Clear comparison
          </button>
        )}
      </div>

      {!canCompare && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
          <p>Select at least 2 colleges to start a comparison.</p>
          <Link href="/colleges" className="mt-3 inline-block rounded bg-slate-900 px-3 py-1.5 text-white">
            Go to listings
          </Link>
        </div>
      )}

      {isError && canCompare && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>Unable to load this comparison.</p>
          <button
            onClick={() => refetch()}
            className="mt-2 rounded border border-red-300 bg-white px-3 py-1.5 text-sm hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && canCompare && <p className="text-sm text-slate-600">Loading comparison...</p>}

      {data && data.items.length >= 2 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              {data.items.length} colleges selected {isFetching && "- refreshing"}
            </p>
            <div className="flex flex-wrap gap-2">
              {data.items.map((college) => (
                <button
                  key={college.id}
                  onClick={() => removeCollegeAndSync(college.id)}
                  className="rounded-full border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-100"
                >
                  {college.name} x
                </button>
              ))}
            </div>
            {user ? (
              <button
                onClick={() => saveComparison(effectiveIds)}
                className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
              >
                Save this comparison
              </button>
            ) : (
              <Link href="/login" className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700">
                Login to save
              </Link>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="hidden w-full min-w-[760px] border-collapse text-sm md:table">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-3 py-2 text-left font-medium">Metric</th>
                  {data.items.map((college) => (
                    <th key={college.id} className="px-3 py-2 text-left font-medium">
                      {college.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2 font-medium">Location</td>
                  {data.items.map((college) => (
                    <td key={college.id} className="px-3 py-2">
                      {college.location}, {college.state}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2 font-medium">Annual fees</td>
                  {data.items.map((college) => (
                    <td key={college.id} className="px-3 py-2">
                      {formatCurrency(college.feesAnnual)}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2 font-medium">Rating</td>
                  {data.items.map((college) => (
                    <td key={college.id} className="px-3 py-2">
                      {college.rating.toFixed(1)} / 5
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="px-3 py-2 font-medium">Avg package</td>
                  {data.items.map((college) => (
                    <td key={college.id} className="px-3 py-2">
                      {college.placements.averagePackageLpa} LPA
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium">Highest package</td>
                  {data.items.map((college) => (
                    <td key={college.id} className="px-3 py-2">
                      {college.placements.highestPackageLpa} LPA
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>

            <div className="space-y-3 md:hidden">
              {data.items.map((college) => (
                <article key={college.id} className="rounded-lg border border-slate-200 p-3">
                  <h3 className="font-semibold">{college.name}</h3>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <p className="text-slate-600">Location</p>
                    <p>
                      {college.location}, {college.state}
                    </p>
                    <p className="text-slate-600">Annual fees</p>
                    <p>{formatCurrency(college.feesAnnual)}</p>
                    <p className="text-slate-600">Rating</p>
                    <p>{college.rating.toFixed(1)} / 5</p>
                    <p className="text-slate-600">Avg package</p>
                    <p>{college.placements.averagePackageLpa} LPA</p>
                    <p className="text-slate-600">Highest package</p>
                    <p>{college.placements.highestPackageLpa} LPA</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
