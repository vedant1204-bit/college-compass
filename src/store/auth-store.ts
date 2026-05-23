"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type User = {
  id: string;
  name: string;
  email: string;
};

type AuthStore = {
  user: User | null;
  login: (payload: { name: string; email: string }) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      login: ({ name, email }) => {
        const normalizedName = name.trim() || "Student";
        set({
          user: {
            id: email.toLowerCase(),
            name: normalizedName,
            email: email.toLowerCase(),
          },
        });
      },
      logout: () => set({ user: null }),
    }),
    {
      name: "campus-compass-auth",
    },
  ),
);
