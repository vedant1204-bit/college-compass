"use client";

import { useAuthStore } from "@/store/auth-store";
import { useSavedStore } from "@/store/saved-store";
import Link from "next/link";

type SaveCollegeButtonProps = {
  collegeId: string;
};

export function SaveCollegeButton({ collegeId }: SaveCollegeButtonProps) {
  const user = useAuthStore((state) => state.user);
  const savedCollegeIds = useSavedStore((state) => state.savedCollegeIds);
  const toggleCollege = useSavedStore((state) => state.toggleCollege);
  const isSaved = savedCollegeIds.includes(collegeId);

  if (!user) {
    return (
      <Link href="/login" className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700">
        Login to save
      </Link>
    );
  }

  return (
    <button
      onClick={() => toggleCollege(collegeId)}
      className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
    >
      {isSaved ? "Saved" : "Save college"}
    </button>
  );
}
