"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  emptyCertification,
  emptyEducation,
  emptyExperience,
  emptyProject,
  emptySkillGroup,
} from "@/types/resume";
import { useResumeStore } from "@/store/resume-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AISummaryGenerator } from "@/components/ai/ai-panels";
import { buildSummaryDigest, hasSummarySource } from "@/lib/digest";
import { BulletList } from "./bullet-list";
import { EmptyState, Field } from "./field";

/* --------------------------------- Contact -------------------------------- */

export function ContactEditor() {
  const contact = useResumeStore((s) => s.resume.contact);
  const setContact = useResumeStore((s) => s.setContact);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field
        label="Full name"
        value={contact.fullName}
        onChange={(v) => setContact({ fullName: v })}
        placeholder="Maya Krishnan"
      />
      <Field
        label="Headline"
        value={contact.headline}
        onChange={(v) => setContact({ headline: v })}
        placeholder="Senior Product Engineer"
      />
      <Field
        label="Email"
        type="email"
        value={contact.email}
        onChange={(v) => setContact({ email: v })}
        placeholder="you@email.com"
      />
      <Field
        label="Phone"
        type="tel"
        value={contact.phone}
        onChange={(v) => setContact({ phone: v })}
        placeholder="+1 (555) 000-0000"
      />
      <Field
        label="Location"
        value={contact.location}
        onChange={(v) => setContact({ location: v })}
        placeholder="City, State"
      />
      <Field
        label="LinkedIn"
        value={contact.linkedin}
        onChange={(v) => setContact({ linkedin: v })}
        placeholder="linkedin.com/in/you"
      />
      <Field
        label="Website / portfolio"
        value={contact.website}
        onChange={(v) => setContact({ website: v })}
        placeholder="you.dev"
        className="sm:col-span-2"
      />
    </div>
  );
}

/* --------------------------------- Summary -------------------------------- */

export function SummaryEditor() {
  const resume = useResumeStore((s) => s.resume);
  const setSummary = useResumeStore((s) => s.setSummary);

  return (
    <div className="space-y-2">
      <Textarea
        value={resume.summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="2–3 sentences: who you are, years of experience, top skills, one standout achievement."
        className="min-h-[96px]"
      />
      <AISummaryGenerator
        digest={buildSummaryDigest(resume)}
        hasContent={hasSummarySource(resume)}
        onAccept={setSummary}
      />
    </div>
  );
}

/* ------------------------------- Experience ------------------------------- */

export function ExperienceEditor() {
  const experience = useResumeStore((s) => s.resume.experience);
  const { addExperience, updateExperience, removeExperience } = useResumeStore();

  if (experience.length === 0) {
    return (
      <EmptyState
        title="Your work history goes here"
        description="This is the section recruiters and ATS systems weigh most. Add a role, then let the AI turn a plain description of your work into polished bullets."
        action={
          <Button size="sm" onClick={() => addExperience(emptyExperience())}>
            <Plus className="h-3.5 w-3.5" />
            Add your first role
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {experience.map((exp) => (
        <div key={exp.id} className="rounded-lg border bg-card/50 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Job title"
              value={exp.role}
              onChange={(v) => updateExperience(exp.id, { role: v })}
              placeholder="Software Engineer"
            />
            <Field
              label="Company"
              value={exp.company}
              onChange={(v) => updateExperience(exp.id, { company: v })}
              placeholder="Acme Corp"
            />
            <Field
              label="Location"
              value={exp.location}
              onChange={(v) => updateExperience(exp.id, { location: v })}
              placeholder="Remote"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Start"
                value={exp.startDate}
                onChange={(v) => updateExperience(exp.id, { startDate: v })}
                placeholder="Jun 2021"
              />
              <Field
                label="End"
                value={exp.current ? "Present" : exp.endDate}
                onChange={(v) => updateExperience(exp.id, { endDate: v })}
                placeholder="Mar 2024"
                className={exp.current ? "opacity-50" : ""}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Switch
              id={`current-${exp.id}`}
              checked={exp.current}
              onCheckedChange={(v) => updateExperience(exp.id, { current: v })}
            />
            <Label htmlFor={`current-${exp.id}`} className="cursor-pointer">
              I currently work here
            </Label>
          </div>

          <div className="mt-4">
            <Label className="mb-2 block">Achievements</Label>
            <BulletList
              bullets={exp.bullets}
              roleContext={[exp.role, exp.company].filter(Boolean).join(" at ") || undefined}
              onChange={(bullets) => updateExperience(exp.id, { bullets })}
            />
          </div>

          <div className="mt-3 flex justify-end border-t pt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeExperience(exp.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove role
            </Button>
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => addExperience(emptyExperience())}>
        <Plus className="h-3.5 w-3.5" />
        Add another role
      </Button>
    </div>
  );
}

/* -------------------------------- Education -------------------------------- */

export function EducationEditor() {
  const education = useResumeStore((s) => s.resume.education);
  const { addEducation, updateEducation, removeEducation } = useResumeStore();

  if (education.length === 0) {
    return (
      <EmptyState
        title="Add your education"
        description="School, degree, and dates are enough — many ATS screenings require a filled education field even for senior roles."
        action={
          <Button size="sm" onClick={() => addEducation(emptyEducation())}>
            <Plus className="h-3.5 w-3.5" />
            Add education
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {education.map((edu) => (
        <div key={edu.id} className="rounded-lg border bg-card/50 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="School"
              value={edu.school}
              onChange={(v) => updateEducation(edu.id, { school: v })}
              placeholder="University of California, Berkeley"
              className="sm:col-span-2"
            />
            <Field
              label="Degree"
              value={edu.degree}
              onChange={(v) => updateEducation(edu.id, { degree: v })}
              placeholder="B.S."
            />
            <Field
              label="Field of study"
              value={edu.field}
              onChange={(v) => updateEducation(edu.id, { field: v })}
              placeholder="Computer Science"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Start year"
                value={edu.startDate}
                onChange={(v) => updateEducation(edu.id, { startDate: v })}
                placeholder="2018"
              />
              <Field
                label="End year"
                value={edu.endDate}
                onChange={(v) => updateEducation(edu.id, { endDate: v })}
                placeholder="2022"
              />
            </div>
            <Field
              label="GPA (optional)"
              value={edu.gpa}
              onChange={(v) => updateEducation(edu.id, { gpa: v })}
              placeholder="3.8"
            />
            <Field
              label="Honors / notes (optional)"
              value={edu.notes}
              onChange={(v) => updateEducation(edu.id, { notes: v })}
              placeholder="Dean's List, relevant coursework…"
              className="sm:col-span-2"
            />
          </div>
          <div className="mt-3 flex justify-end border-t pt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeEducation(edu.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => addEducation(emptyEducation())}>
        <Plus className="h-3.5 w-3.5" />
        Add another
      </Button>
    </div>
  );
}

/* --------------------------------- Skills --------------------------------- */

export function SkillsEditor() {
  const skills = useResumeStore((s) => s.resume.skills);
  const { addSkillGroup, updateSkillGroup, removeSkillGroup } = useResumeStore();

  if (skills.length === 0) {
    return (
      <EmptyState
        title="List your skills"
        description="Group them by category (Languages, Frameworks, Tools). A dedicated skills section is the densest keyword block an ATS can match against a job description."
        action={
          <Button size="sm" onClick={() => addSkillGroup(emptySkillGroup())}>
            <Plus className="h-3.5 w-3.5" />
            Add a skill group
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {skills.map((group) => (
        <div key={group.id} className="flex items-start gap-2">
          <Input
            value={group.category}
            onChange={(e) => updateSkillGroup(group.id, { category: e.target.value })}
            placeholder="Category"
            className="w-36 shrink-0"
          />
          <Input
            value={group.skills}
            onChange={(e) => updateSkillGroup(group.id, { skills: e.target.value })}
            placeholder="TypeScript, React, Node.js, PostgreSQL"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeSkillGroup(group.id)}
            aria-label="Remove skill group"
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => addSkillGroup(emptySkillGroup())}>
        <Plus className="h-3.5 w-3.5" />
        Add group
      </Button>
    </div>
  );
}

/* -------------------------------- Projects --------------------------------- */

export function ProjectsEditor() {
  const projects = useResumeStore((s) => s.resume.projects);
  const { addProject, updateProject, removeProject } = useResumeStore();

  if (projects.length === 0) {
    return (
      <EmptyState
        title="Show what you've built"
        description="Side projects and open source carry real weight, especially early in a career. One line about what it is, plus a bullet on the hard part you solved."
        action={
          <Button size="sm" onClick={() => addProject(emptyProject())}>
            <Plus className="h-3.5 w-3.5" />
            Add a project
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {projects.map((proj) => (
        <div key={proj.id} className="rounded-lg border bg-card/50 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Project name"
              value={proj.name}
              onChange={(v) => updateProject(proj.id, { name: v })}
              placeholder="OpenShelf"
            />
            <Field
              label="Link (optional)"
              value={proj.link}
              onChange={(v) => updateProject(proj.id, { link: v })}
              placeholder="github.com/you/project"
            />
            <Field
              label="One-line description"
              value={proj.description}
              onChange={(v) => updateProject(proj.id, { description: v })}
              placeholder="Open-source inventory system used by 40+ libraries"
              className="sm:col-span-2"
            />
          </div>
          <div className="mt-4">
            <Label className="mb-2 block">Highlights (optional)</Label>
            <BulletList
              bullets={proj.bullets}
              roleContext={proj.name ? `the ${proj.name} project` : undefined}
              onChange={(bullets) => updateProject(proj.id, { bullets })}
            />
          </div>
          <div className="mt-3 flex justify-end border-t pt-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeProject(proj.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove project
            </Button>
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => addProject(emptyProject())}>
        <Plus className="h-3.5 w-3.5" />
        Add another project
      </Button>
    </div>
  );
}

/* ----------------------------- Certifications ------------------------------ */

export function CertificationsEditor() {
  const certifications = useResumeStore((s) => s.resume.certifications);
  const { addCertification, updateCertification, removeCertification } = useResumeStore();

  if (certifications.length === 0) {
    return (
      <EmptyState
        title="Certifications and licenses"
        description="Only add ones relevant to your target role — certifications often map directly to required-qualification filters in ATS screening."
        action={
          <Button size="sm" onClick={() => addCertification(emptyCertification())}>
            <Plus className="h-3.5 w-3.5" />
            Add certification
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {certifications.map((cert) => (
        <div key={cert.id} className="flex items-start gap-2">
          <Input
            value={cert.name}
            onChange={(e) => updateCertification(cert.id, { name: e.target.value })}
            placeholder="AWS Solutions Architect"
          />
          <Input
            value={cert.issuer}
            onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })}
            placeholder="Issuer"
            className="w-44 shrink-0"
          />
          <Input
            value={cert.date}
            onChange={(e) => updateCertification(cert.id, { date: e.target.value })}
            placeholder="2024"
            className="w-20 shrink-0"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeCertification(cert.id)}
            aria-label="Remove certification"
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => addCertification(emptyCertification())}>
        <Plus className="h-3.5 w-3.5" />
        Add another
      </Button>
    </div>
  );
}
