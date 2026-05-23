import { CompareTable } from "@/components/compare-table";
import { Suspense } from "react";

export default function ComparePage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading comparison...</p>}>
      <CompareTable />
    </Suspense>
  );
}
