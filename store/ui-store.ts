"use client";

import { create } from "zustand";
import { Tone } from "@/lib/ai/prompts";

export type SaveStatus = "idle" | "saving" | "saved";

interface UIState {
  tone: Tone;
  setTone: (t: Tone) => void;
  saveStatus: SaveStatus;
  setSaveStatus: (s: SaveStatus) => void;
  /** Width of the editor panel as a fraction of the split container (0.3–0.7). */
  splitRatio: number;
  setSplitRatio: (r: number) => void;
  jobMatcherOpen: boolean;
  setJobMatcherOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  tone: "impactful",
  setTone: (tone) => set({ tone }),
  saveStatus: "idle",
  setSaveStatus: (saveStatus) => set({ saveStatus }),
  splitRatio: 0.5,
  setSplitRatio: (r) => set({ splitRatio: Math.min(0.7, Math.max(0.3, r)) }),
  jobMatcherOpen: false,
  setJobMatcherOpen: (jobMatcherOpen) => set({ jobMatcherOpen }),
}));
