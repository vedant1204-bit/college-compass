"use client";

import Link from "next/link";
import { College } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { SaveCollegeButton } from "@/components/save-college-button";

type CollegeCardProps = {
  college: College;
  selectedForCompare: boolean;
  onToggleCompare: (id: string) => void;
  compareDisabled: boolean;
};

export function CollegeCard({
  college,
  selectedForCompare,
  onToggleCompare,
  compareDisabled,
}: CollegeCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-tight">
            <Link href={`/colleges/${college.id}`} className="hover:text-slate-700">
              {college.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {college.location}, {college.state}
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-medium text-emerald-700">
          {college.rating.toFixed(1)} / 5
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-700 line-clamp-2">{college.overview}</p>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div>
          <p className="text-slate-500">Annual fees</p>
          <p className="font-semibold text-slate-900">{formatCurrency(college.feesAnnual)}</p>
        </div>
        <div className="text-right">
          <p className="text-slate-500">Avg package</p>
          <p className="font-semibold text-slate-900">{college.placements.averagePackageLpa} LPA</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {college.examsAccepted.map((exam) => (
          <span key={exam} className="rounded bg-slate-100 px-2 py-1 text-xs text-slate-700">
            {exam}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          onClick={() => onToggleCompare(college.id)}
          disabled={compareDisabled}
          aria-pressed={selectedForCompare}
          className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
        >
          {selectedForCompare ? "Added to compare" : "Add to compare"}
        </button>
        <SaveCollegeButton collegeId={college.id} />
      </div>
    </article>
  );
}
