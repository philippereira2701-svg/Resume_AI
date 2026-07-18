"use client";

import { create } from "zustand";
import { temporal } from "zundo";
import {
  Resume,
  SectionKey,
  TemplateId,
  Contact,
  ExperienceItem,
  EducationItem,
  SkillGroup,
  ProjectItem,
  CertificationItem,
  emptyResume,
} from "@/types/resume";

interface ResumeState {
  resume: Resume;
  hydrated: boolean;
  setHydrated: (v: boolean) => void;
  setResume: (resume: Resume) => void;
  setContact: (patch: Partial<Contact>) => void;
  setSummary: (summary: string) => void;
  setTemplate: (template: TemplateId) => void;
  setSectionOrder: (order: SectionKey[]) => void;

  addExperience: (item: ExperienceItem) => void;
  updateExperience: (id: string, patch: Partial<ExperienceItem>) => void;
  removeExperience: (id: string) => void;

  addEducation: (item: EducationItem) => void;
  updateEducation: (id: string, patch: Partial<EducationItem>) => void;
  removeEducation: (id: string) => void;

  addSkillGroup: (item: SkillGroup) => void;
  updateSkillGroup: (id: string, patch: Partial<SkillGroup>) => void;
  removeSkillGroup: (id: string) => void;

  addProject: (item: ProjectItem) => void;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  removeProject: (id: string) => void;

  addCertification: (item: CertificationItem) => void;
  updateCertification: (id: string, patch: Partial<CertificationItem>) => void;
  removeCertification: (id: string) => void;
}

function touch(resume: Resume): Resume {
  return { ...resume, updatedAt: Date.now() };
}

function updateById<T extends { id: string }>(
  list: T[],
  id: string,
  patch: Partial<T>
): T[] {
  return list.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export const useResumeStore = create<ResumeState>()(
  temporal(
    (set) => ({
      resume: emptyResume(),
      hydrated: false,
      setHydrated: (v) => set({ hydrated: v }),
      setResume: (resume) => set({ resume: touch(resume) }),
      setContact: (patch) =>
        set((s) => ({
          resume: touch({ ...s.resume, contact: { ...s.resume.contact, ...patch } }),
        })),
      setSummary: (summary) =>
        set((s) => ({ resume: touch({ ...s.resume, summary }) })),
      setTemplate: (template) =>
        set((s) => ({ resume: touch({ ...s.resume, template }) })),
      setSectionOrder: (sectionOrder) =>
        set((s) => ({ resume: touch({ ...s.resume, sectionOrder }) })),

      addExperience: (item) =>
        set((s) => ({
          resume: touch({ ...s.resume, experience: [...s.resume.experience, item] }),
        })),
      updateExperience: (id, patch) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            experience: updateById(s.resume.experience, id, patch),
          }),
        })),
      removeExperience: (id) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            experience: s.resume.experience.filter((e) => e.id !== id),
          }),
        })),

      addEducation: (item) =>
        set((s) => ({
          resume: touch({ ...s.resume, education: [...s.resume.education, item] }),
        })),
      updateEducation: (id, patch) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            education: updateById(s.resume.education, id, patch),
          }),
        })),
      removeEducation: (id) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            education: s.resume.education.filter((e) => e.id !== id),
          }),
        })),

      addSkillGroup: (item) =>
        set((s) => ({
          resume: touch({ ...s.resume, skills: [...s.resume.skills, item] }),
        })),
      updateSkillGroup: (id, patch) =>
        set((s) => ({
          resume: touch({ ...s.resume, skills: updateById(s.resume.skills, id, patch) }),
        })),
      removeSkillGroup: (id) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            skills: s.resume.skills.filter((e) => e.id !== id),
          }),
        })),

      addProject: (item) =>
        set((s) => ({
          resume: touch({ ...s.resume, projects: [...s.resume.projects, item] }),
        })),
      updateProject: (id, patch) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            projects: updateById(s.resume.projects, id, patch),
          }),
        })),
      removeProject: (id) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            projects: s.resume.projects.filter((e) => e.id !== id),
          }),
        })),

      addCertification: (item) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            certifications: [...s.resume.certifications, item],
          }),
        })),
      updateCertification: (id, patch) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            certifications: updateById(s.resume.certifications, id, patch),
          }),
        })),
      removeCertification: (id) =>
        set((s) => ({
          resume: touch({
            ...s.resume,
            certifications: s.resume.certifications.filter((e) => e.id !== id),
          }),
        })),
    }),
    {
      limit: 100,
      partialize: (state) => ({ resume: state.resume }),
      // Group rapid keystrokes into one undo step instead of one per character.
      handleSet: (handleSet) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        return (state) => {
          if (timer) return;
          handleSet(state);
          timer = setTimeout(() => (timer = undefined), 600);
        };
      },
      equality: (past, current) => past.resume === current.resume,
    }
  )
);

export const useTemporalStore = () => useResumeStore.temporal;
