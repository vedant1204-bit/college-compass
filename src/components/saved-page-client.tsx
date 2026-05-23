"use client";

import Link from "next/link";
import { colleges } from "@/lib/data/colleges";
import { useAuthStore } from "@/store/auth-store";
import { useSavedStore } from "@/store/saved-store";
import { formatCurrency } from "@/lib/format";

export function SavedPageClient() {
  const user = useAuthStore((state) => state.user);
  const savedCollegeIds = useSavedStore((state) => state.savedCollegeIds);
  const savedComparisons = useSavedStore((state) => state.savedComparisons);
  const clearAll = useSavedStore((state) => state.clearAll);
  const removeComparison = useSavedStore((state) => state.removeComparison);

  if (!user) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
        <p>Login to view and manage saved colleges and comparisons.</p>
        <Link href="/login" className="mt-3 inline-block rounded bg-slate-900 px-3 py-1.5 text-white">
          Go to login
        </Link>
      </section>
    );
  }

  const savedColleges = colleges.filter((college) => savedCollegeIds.includes(college.id));

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Saved items</h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your shortlist and comparison sets in one place.
          </p>
        </div>
        <button
          onClick={clearAll}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
        >
          Clear all
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Saved colleges ({savedColleges.length})</h2>
        <div className="mt-3 space-y-3">
          {savedColleges.length === 0 && <p className="text-sm text-slate-600">No saved colleges yet.</p>}
          {savedColleges.map((college) => (
            <div key={college.id} className="flex items-center justify-between gap-3 rounded border border-slate-200 p-3">
              <div>
                <p className="font-medium">{college.name}</p>
                <p className="text-sm text-slate-600">
                  {college.location} • {formatCurrency(college.feesAnnual)}
                </p>
              </div>
              <Link href={`/colleges/${college.id}`} className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100">
                View
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Saved comparisons ({savedComparisons.length})</h2>
        <div className="mt-3 space-y-3">
          {savedComparisons.length === 0 && <p className="text-sm text-slate-600">No saved comparisons yet.</p>}
          {savedComparisons.map((comparison) => (
            <div key={comparison.id} className="flex items-center justify-between gap-3 rounded border border-slate-200 p-3">
              <div>
                <p className="font-medium">{comparison.collegeIds.length} colleges selected</p>
                <p className="text-sm text-slate-600">
                  Saved on {new Date(comparison.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/compare?ids=${comparison.collegeIds.join(",")}`}
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
                >
                  Open
                </Link>
                <button
                  onClick={() => removeComparison(comparison.id)}
                  className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
