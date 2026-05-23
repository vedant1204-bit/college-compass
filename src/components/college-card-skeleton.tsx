export function CollegeCardSkeleton() {
  return (
    <article className="animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="h-5 w-3/4 rounded bg-slate-200" />
      <div className="mt-2 h-4 w-1/3 rounded bg-slate-200" />
      <div className="mt-4 h-4 w-full rounded bg-slate-100" />
      <div className="mt-2 h-4 w-11/12 rounded bg-slate-100" />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="h-14 rounded bg-slate-100" />
        <div className="h-14 rounded bg-slate-100" />
      </div>
      <div className="mt-5 flex gap-2">
        <div className="h-9 w-32 rounded bg-slate-200" />
        <div className="h-9 w-24 rounded bg-slate-200" />
      </div>
    </article>
  );
}
