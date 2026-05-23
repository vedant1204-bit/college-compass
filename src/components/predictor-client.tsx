"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { formatCurrency } from "@/lib/format";
import { PredictorBand, PredictorResponse } from "@/lib/types";

type PredictorClientProps = {
  supportedExams: string[];
};

type SubmittedPredictorInput = {
  exam: string;
  rank: number;
};

const FIT_BAND_STYLES: Record<PredictorBand, string> = {
  safe: "bg-emerald-50 text-emerald-700 border-emerald-200",
  target: "bg-amber-50 text-amber-700 border-amber-200",
  reach: "bg-blue-50 text-blue-700 border-blue-200",
};

export function PredictorClient({ supportedExams }: PredictorClientProps) {
  const defaultExam = supportedExams[0] ?? "";
  const [exam, setExam] = useState(defaultExam);
  const [rankInput, setRankInput] = useState("");
  const [formError, setFormError] = useState("");
  const [submittedInput, setSubmittedInput] = useState<SubmittedPredictorInput | null>(null);

  const apiUrl = useMemo(() => {
    if (!submittedInput) {
      return "";
    }
    const params = new URLSearchParams({
      exam: submittedInput.exam,
      rank: String(submittedInput.rank),
      limit: "8",
    });
    return `/api/predictor?${params.toString()}`;
  }, [submittedInput]);

  const { data, isLoading, isError, refetch, isFetching } = useQuery<PredictorResponse & { supportedExams: string[] }>({
    queryKey: ["predictor", apiUrl],
    queryFn: async () => {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch predictions");
      }
      return response.json() as Promise<PredictorResponse & { supportedExams: string[] }>;
    },
    enabled: Boolean(submittedInput),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rank = Number(rankInput);

    if (!exam) {
      setFormError("Please select an exam.");
      return;
    }
    if (!Number.isFinite(rank) || rank <= 0) {
      setFormError("Please enter a valid positive rank.");
      return;
    }

    setFormError("");
    setSubmittedInput({ exam, rank: Math.floor(rank) });
  }

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold">College Predictor</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your exam and rank to get suggested colleges using dataset-based fit scoring.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
          <select
            value={exam}
            onChange={(event) => setExam(event.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            {supportedExams.map((examName) => (
              <option key={examName} value={examName}>
                {examName}
              </option>
            ))}
          </select>
          <input
            value={rankInput}
            onChange={(event) => setRankInput(event.target.value)}
            placeholder="Enter rank (e.g. 12500)"
            className="rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
          <button type="submit" className="rounded bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-700">
            Predict colleges
          </button>
        </form>

        {formError && <p className="mt-2 text-sm text-red-600">{formError}</p>}
      </div>

      {isLoading && <p className="text-sm text-slate-600">Generating recommendations...</p>}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>Could not generate recommendations right now.</p>
          <button
            onClick={() => refetch()}
            className="mt-2 rounded border border-red-300 bg-white px-3 py-1.5 text-sm hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {data && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
            <p>
              Predictions for <span className="font-medium">{data.exam}</span> rank{" "}
              <span className="font-medium">{data.rank}</span>
            </p>
            {isFetching ? <p className="text-slate-500">Refreshing...</p> : <p>{data.totalMatches} matches</p>}
          </div>

          {data.items.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
              No recommendations found for this exam/rank combination. Try a different exam or rank value.
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {data.items.map((item) => (
              <article key={item.college.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">{item.college.name}</h2>
                    <p className="text-sm text-slate-600">
                      {item.college.location}, {item.college.state}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${FIT_BAND_STYLES[item.fitBand]}`}
                  >
                    {item.fitBand}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-700">{item.reason}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded border border-slate-200 p-2">
                    <p className="text-slate-500">Estimated cutoff</p>
                    <p className="font-semibold">{item.estimatedCutoffRank}</p>
                  </div>
                  <div className="rounded border border-slate-200 p-2">
                    <p className="text-slate-500">Recommendation score</p>
                    <p className="font-semibold">{item.recommendationScore}</p>
                  </div>
                  <div className="rounded border border-slate-200 p-2">
                    <p className="text-slate-500">Annual fees</p>
                    <p className="font-semibold">{formatCurrency(item.college.feesAnnual)}</p>
                  </div>
                  <div className="rounded border border-slate-200 p-2">
                    <p className="text-slate-500">Avg package</p>
                    <p className="font-semibold">{item.college.placements.averagePackageLpa} LPA</p>
                  </div>
                </div>

                <div className="mt-3">
                  <Link
                    href={`/colleges/${item.college.id}`}
                    className="rounded border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
                  >
                    View details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
