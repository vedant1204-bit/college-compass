import { CollegeSearchClient } from "@/components/college-search-client";
import { Suspense } from "react";

export default function CollegesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Loading college search...</p>}>
      <CollegeSearchClient />
    </Suspense>
  );
}
