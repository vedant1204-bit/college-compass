"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type CompareStore = {
  selectedCollegeIds: string[];
  toggleCollege: (collegeId: string) => void;
  removeCollege: (collegeId: string) => void;
  clear: () => void;
  setSelectedCollegeIds: (collegeIds: string[]) => void;
};

function normalizeCollegeIds(collegeIds: string[]): string[] {
  return [...new Set(collegeIds)].filter(Boolean).slice(0, 3);
}

export const useCompareStore = create<CompareStore>()(
  persist(
    (set) => ({
      selectedCollegeIds: [],
      toggleCollege: (collegeId) => {
        set((state) => {
          const selected = state.selectedCollegeIds;
          if (selected.includes(collegeId)) {
            return {
              selectedCollegeIds: selected.filter((id) => id !== collegeId),
            };
          }

          if (selected.length >= 3) {
            return state;
          }

          return {
            selectedCollegeIds: [...selected, collegeId],
          };
        });
      },
      removeCollege: (collegeId) => {
        set((state) => ({
          selectedCollegeIds: state.selectedCollegeIds.filter((id) => id !== collegeId),
        }));
      },
      clear: () => set({ selectedCollegeIds: [] }),
      setSelectedCollegeIds: (collegeIds) => {
        set({
          selectedCollegeIds: normalizeCollegeIds(collegeIds),
        });
      },
    }),
    {
      name: "campus-compass-compare",
    },
  ),
);
