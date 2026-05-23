import Link from "next/link";

export default function HomePage() {
  return (
    <section className="grid flex-1 place-items-center">
      <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight">Campus Compass</h1>
        <p className="mt-3 text-slate-600">
          A focused MVP for college discovery, comparison, and shortlist management.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/colleges" className="rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">
            Start exploring colleges
          </Link>
          <Link href="/compare" className="rounded border border-slate-300 px-4 py-2 hover:bg-slate-100">
            Compare colleges
          </Link>
          <Link href="/predictor" className="rounded border border-slate-300 px-4 py-2 hover:bg-slate-100">
            Try predictor
          </Link>
        </div>
      </div>
    </section>
  );
}
