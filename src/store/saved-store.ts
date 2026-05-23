"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type SavedComparison = {
  id: string;
  collegeIds: string[];
  createdAt: string;
};

type SavedStore = {
  savedCollegeIds: string[];
  savedComparisons: SavedComparison[];
  toggleCollege: (collegeId: string) => void;
  saveComparison: (collegeIds: string[]) => void;
  removeComparison: (comparisonId: string) => void;
  clearAll: () => void;
};

export const useSavedStore = create<SavedStore>()(
  persist(
    (set, get) => ({
      savedCollegeIds: [],
      savedComparisons: [],
      toggleCollege: (collegeId) => {
        const current = get().savedCollegeIds;
        const exists = current.includes(collegeId);
        set({
          savedCollegeIds: exists
            ? current.filter((item) => item !== collegeId)
            : [...current, collegeId],
        });
      },
      saveComparison: (collegeIds) => {
        const uniqueIds = [...new Set(collegeIds)].slice(0, 3);

        if (uniqueIds.length < 2) {
          return;
        }

        const signature = uniqueIds.slice().sort().join("|");
        const alreadySaved = get().savedComparisons.some(
          (comparison) => comparison.collegeIds.slice().sort().join("|") === signature,
        );

        if (alreadySaved) {
          return;
        }

        const nextComparison: SavedComparison = {
          id: `cmp-${Date.now()}`,
          collegeIds: uniqueIds,
          createdAt: new Date().toISOString(),
        };

        set({
          savedComparisons: [nextComparison, ...get().savedComparisons],
        });
      },
      removeComparison: (comparisonId) => {
        set({
          savedComparisons: get().savedComparisons.filter((item) => item.id !== comparisonId),
        });
      },
      clearAll: () => set({ savedCollegeIds: [], savedComparisons: [] }),
    }),
    {
      name: "campus-compass-saved",
    },
  ),
);
