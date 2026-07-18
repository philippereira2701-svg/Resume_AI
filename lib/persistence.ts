"use client";

import localforage from "localforage";
import { Resume, resumeSchema } from "@/types/resume";

const STORE_KEY = "resumeforge:resume";

const store = localforage.createInstance({
  name: "resumeforge",
  storeName: "resumes",
  description: "ResumeForge AI local resume storage",
});

export async function loadResume(): Promise<Resume | null> {
  try {
    const raw = await store.getItem<unknown>(STORE_KEY);
    if (!raw) return null;
    const parsed = resumeSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveResume(resume: Resume): Promise<void> {
  await store.setItem(STORE_KEY, resume);
}

export async function clearResume(): Promise<void> {
  await store.removeItem(STORE_KEY);
}
