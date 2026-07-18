"use client";

import { useEffect } from "react";
import { useResumeStore } from "@/store/resume-store";
import { useUIStore } from "@/store/ui-store";
import { loadResume, saveResume } from "@/lib/persistence";

/**
 * Hydrates the resume from IndexedDB on mount, then autosaves on change
 * (debounced) with a save-status indicator. Undo history starts clean
 * after hydration so "undo" can't wipe a restored resume.
 */
export function useAutosave() {
  const hydrated = useResumeStore((s) => s.hydrated);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await loadResume();
      if (cancelled) return;
      const store = useResumeStore.getState();
      if (stored) store.setResume(stored);
      useResumeStore.temporal.getState().clear();
      store.setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useResumeStore.subscribe((state, prev) => {
      if (state.resume === prev.resume) return;
      useUIStore.getState().setSaveStatus("saving");
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          await saveResume(useResumeStore.getState().resume);
          useUIStore.getState().setSaveStatus("saved");
        } catch {
          useUIStore.getState().setSaveStatus("idle");
        }
      }, 1000);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [hydrated]);
}
