import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollegeById } from "@/lib/colleges";
import { formatCurrency } from "@/lib/format";
import { SaveCollegeButton } from "@/components/save-college-button";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CollegeDetailPage({ params }: PageProps) {
  const { id } = await params;
  const college = getCollegeById(id);

  if (!college) {
    notFound();
  }

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-500">
          {college.location}, {college.state}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">{college.name}</h1>
        <p className="mt-2 text-slate-700">{college.overview}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            Rating: {college.rating.toFixed(1)} / 5
          </span>
          <span className="rounded bg-slate-100 px-3 py-1 text-sm">
            Fees: {formatCurrency(college.feesAnnual)} per year
          </span>
          <SaveCollegeButton collegeId={college.id} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Courses</h2>
          <div className="mt-3 space-y-3">
            {college.courses.map((course) => (
              <div key={course.name} className="rounded border border-slate-200 p-3">
                <h3 className="font-medium">{course.name}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {course.duration} • {course.seats} seats
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {formatCurrency(course.feesPerYear)} / year
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Placements</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded border border-slate-200 p-3">
              <p className="text-slate-500">Average package</p>
              <p className="mt-1 font-semibold">{college.placements.averagePackageLpa} LPA</p>
            </div>
            <div className="rounded border border-slate-200 p-3">
              <p className="text-slate-500">Highest package</p>
              <p className="mt-1 font-semibold">{college.placements.highestPackageLpa} LPA</p>
            </div>
            <div className="rounded border border-slate-200 p-3">
              <p className="text-slate-500">Placement rate</p>
              <p className="mt-1 font-semibold">{college.placements.placementRate}%</p>
            </div>
            <div className="rounded border border-slate-200 p-3">
              <p className="text-slate-500">Top recruiters</p>
              <p className="mt-1 font-semibold">{college.placements.topRecruiters.slice(0, 2).join(", ")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Student reviews</h2>
        <div className="mt-3 space-y-3">
          {college.reviews.map((review) => (
            <article key={review.id} className="rounded border border-slate-200 p-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium">{review.title}</h3>
                <span className="text-sm text-emerald-700">{review.rating.toFixed(1)} / 5</span>
              </div>
              <p className="mt-1 text-sm text-slate-700">{review.comment}</p>
              <p className="mt-2 text-xs text-slate-500">
                {review.author} • {new Date(review.createdAt).toLocaleDateString("en-IN")}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div>
        <Link href="/colleges" className="text-sm text-slate-700 underline">
          Back to listings
        </Link>
      </div>
    </section>
  );
}
