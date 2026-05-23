"use client";

import Link from "next/link";
import { colleges } from "@/lib/data/colleges";
import { College } from "@/lib/types";
import { useCompareStore } from "@/store/compare-store";

export function CompareTray() {
  const selectedCollegeIds = useCompareStore((state) => state.selectedCollegeIds);
  const removeCollege = useCompareStore((state) => state.removeCollege);
  const clear = useCompareStore((state) => state.clear);

  if (selectedCollegeIds.length === 0) {
    return null;
  }

  const selectedColleges = selectedCollegeIds
    .map((id) => colleges.find((college) => college.id === id))
    .filter((college): college is College => Boolean(college));
  const compareHref =
    selectedCollegeIds.length >= 2
      ? `/compare?ids=${selectedCollegeIds.join(",")}`
      : "/compare";

  return (
    <div className="sticky bottom-4 z-20 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">Comparison shortlist ({selectedCollegeIds.length}/3)</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {selectedColleges.map((college) => (
              <button
                key={college.id}
                onClick={() => removeCollege(college.id)}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-200"
              >
                {college.name} x
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={clear}
            className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
          >
            Clear
          </button>
          <Link
            href={compareHref}
            className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
          >
            Compare now
          </Link>
        </div>
      </div>
    </div>
  );
}
