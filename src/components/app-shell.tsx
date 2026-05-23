"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useCompareStore } from "@/store/compare-store";
import { useSavedStore } from "@/store/saved-store";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const compareCount = useCompareStore((state) => state.selectedCollegeIds.length);
  const savedCount = useSavedStore((state) => state.savedCollegeIds.length);
  const savedComparisonsCount = useSavedStore((state) => state.savedComparisons.length);

  function getFallbackPath(): string {
    if (pathname.startsWith("/colleges/")) {
      return "/colleges";
    }
    if (pathname === "/") {
      return "/colleges";
    }
    return "/";
  }

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(getFallbackPath());
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/colleges" className="text-lg font-semibold tracking-tight">
            Campus Compass
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/colleges" className="rounded px-3 py-1.5 hover:bg-slate-100">
              Colleges
            </Link>
            <Link href="/compare" className="rounded px-3 py-1.5 hover:bg-slate-100">
              Compare ({compareCount})
            </Link>
            <Link href="/predictor" className="rounded px-3 py-1.5 hover:bg-slate-100">
              Predictor
            </Link>
            <Link href="/saved" className="rounded px-3 py-1.5 hover:bg-slate-100">
              Saved ({savedCount + savedComparisonsCount})
            </Link>
            {user ? (
              <>
                <span className="hidden text-slate-600 sm:inline">Hi, {user.name}</span>
                <button
                  onClick={logout}
                  className="rounded bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="rounded bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700">
                Login
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6">
        {!["/", "/colleges"].includes(pathname) && (
          <div className="mb-4">
            <button
              onClick={handleBack}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-100"
            >
              &larr; Back
            </button>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
