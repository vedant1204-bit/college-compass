"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

const APPROVED_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
]);

function isApprovedInstitutionalDomain(domain: string): boolean {
  return domain.endsWith(".edu") || domain.endsWith(".edu.in") || domain.endsWith(".ac.in");
}

function isValidEmail(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

  if (!emailRegex.test(normalizedEmail)) {
    return false;
  }

  const [, domainPart = ""] = normalizedEmail.split("@");
  const domainSections = domainPart.split(".");

  if (domainSections.length < 2) {
    return false;
  }

  const secondLevelDomain = domainSections[domainSections.length - 2] ?? "";
  const topLevelDomain = domainSections[domainSections.length - 1] ?? "";

  // Reject low-quality addresses like `xd@v.in` by enforcing meaningful domain segments.
  if (secondLevelDomain.length < 2 || topLevelDomain.length < 2) {
    return false;
  }

  if (!APPROVED_EMAIL_DOMAINS.has(domainPart) && !isApprovedInstitutionalDomain(domainPart)) {
    return false;
  }

  return true;
}

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const user = useAuthStore((state) => state.user);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const emailIsValid = isValidEmail(email);
  const canSubmit = name.trim().length > 0 && emailIsValid;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Use Gmail/Outlook/Yahoo/iCloud/Proton or an institutional .edu/.ac.in email.");
      return;
    }

    login({ name, email });
    router.push("/colleges");
  }

  return (
    <section className="grid flex-1 place-items-center">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">{user ? "Account" : "Login / Signup"}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Use your real email to access saved colleges and saved comparisons.
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
              placeholder="Aman Verma"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              required
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
              placeholder="name@gmail.com"
            />
            {email.length > 0 && !emailIsValid && (
              <p className="mt-1 text-xs text-red-600">
                Allowed: Gmail/Outlook/Yahoo/iCloud/Proton or institutional .edu/.ac.in email.
              </p>
            )}
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-4 w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue
        </button>
      </form>
    </section>
  );
}
