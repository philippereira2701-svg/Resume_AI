"use client";

import { memo } from "react";
import {
  Resume,
  SectionKey,
  SECTION_LABELS,
  ExperienceItem,
  EducationItem,
  SkillGroup,
  ProjectItem,
  CertificationItem,
  Contact,
  TemplateId,
} from "@/types/resume";
import { getTemplate } from "@/lib/templates";

/**
 * The on-screen resume renderer. Deliberately simple, semantic HTML —
 * single column, real headings, real lists — so what you see mirrors
 * what an ATS parser reads. Fonts are ATS-safe system fonts, not app fonts.
 */

interface TemplateStyle {
  fontClass: string;
  nameClass: string;
  headlineClass: string;
  contactClass: string;
  sectionTitleClass: string;
  bodyClass: string;
  itemTitleClass: string;
  itemMetaClass: string;
  bulletClass: string;
  sectionGap: string;
  accent: string;
  pagePadding: string;
}

const STYLES: Record<TemplateId, TemplateStyle> = {
  meridian: {
    fontClass: "resume-font-serif",
    nameClass: "text-[26px] font-bold tracking-tight",
    headlineClass: "text-[13px] italic",
    contactClass: "text-[11px]",
    sectionTitleClass:
      "text-[12px] font-bold uppercase tracking-[0.14em] border-b border-neutral-400 pb-[3px] mb-[8px]",
    bodyClass: "text-[11.5px] leading-[1.45]",
    itemTitleClass: "text-[12.5px] font-bold",
    itemMetaClass: "text-[11px] italic",
    bulletClass: "text-[11.5px] leading-[1.45]",
    sectionGap: "mb-[16px]",
    accent: "#1a1a1a",
    pagePadding: "px-[56px] py-[48px]",
  },
  atlas: {
    fontClass: "resume-font-sans",
    nameClass: "text-[25px] font-bold tracking-tight",
    headlineClass: "text-[12.5px] font-medium",
    contactClass: "text-[10.5px]",
    sectionTitleClass: "text-[11.5px] font-bold uppercase tracking-[0.12em] mb-[8px]",
    bodyClass: "text-[11px] leading-[1.5]",
    itemTitleClass: "text-[12px] font-bold",
    itemMetaClass: "text-[10.5px]",
    bulletClass: "text-[11px] leading-[1.5]",
    sectionGap: "mb-[15px]",
    accent: "#1f5c50",
    pagePadding: "px-[52px] py-[46px]",
  },
  slate: {
    fontClass: "resume-font-sans",
    nameClass: "text-[22px] font-bold tracking-tight",
    headlineClass: "text-[11.5px] font-medium",
    contactClass: "text-[10px]",
    sectionTitleClass:
      "text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-neutral-300 pb-[2px] mb-[6px]",
    bodyClass: "text-[10.5px] leading-[1.4]",
    itemTitleClass: "text-[11px] font-bold",
    itemMetaClass: "text-[10px]",
    bulletClass: "text-[10.5px] leading-[1.4]",
    sectionGap: "mb-[12px]",
    accent: "#333d47",
    pagePadding: "px-[44px] py-[38px]",
  },
};

function joinContact(c: Contact): string[] {
  return [c.email, c.phone, c.location, c.linkedin, c.website].filter((v) => v.trim());
}

function dateRange(start: string, end: string, current: boolean): string {
  const from = start.trim();
  const to = current ? "Present" : end.trim();
  if (!from && !to) return "";
  return [from, to].filter(Boolean).join(" – ");
}

/* ------------------------- Memoized section blocks ------------------------ */

const Header = memo(function Header({ contact, s }: { contact: Contact; s: TemplateStyle }) {
  const items = joinContact(contact);
  return (
    <header className="mb-[18px]">
      <h1 className={s.nameClass} style={{ color: s.accent }}>
        {contact.fullName || "Your Name"}
      </h1>
      {contact.headline.trim() && (
        <p className={`${s.headlineClass} mt-[2px] text-neutral-700`}>{contact.headline}</p>
      )}
      {items.length > 0 && (
        <p className={`${s.contactClass} mt-[6px] text-neutral-600`}>
          {items.map((item, i) => (
            <span key={i}>
              {i > 0 && <span className="mx-[6px] text-neutral-400">•</span>}
              {item}
            </span>
          ))}
        </p>
      )}
    </header>
  );
});

const SummaryBlock = memo(function SummaryBlock({ summary, s }: { summary: string; s: TemplateStyle }) {
  if (!summary.trim()) return null;
  return (
    <section className={s.sectionGap}>
      <h2 className={s.sectionTitleClass} style={{ color: s.accent }}>
        {SECTION_LABELS.summary}
      </h2>
      <p className={`${s.bodyClass} text-neutral-800`}>{summary}</p>
    </section>
  );
});

const ExperienceBlock = memo(function ExperienceBlock({
  items,
  s,
}: {
  items: ExperienceItem[];
  s: TemplateStyle;
}) {
  const visible = items.filter((e) => e.company.trim() || e.role.trim() || e.bullets.some((b) => b.text.trim()));
  if (visible.length === 0) return null;
  return (
    <section className={s.sectionGap}>
      <h2 className={s.sectionTitleClass} style={{ color: s.accent }}>
        {SECTION_LABELS.experience}
      </h2>
      <div className="space-y-[10px]">
        {visible.map((exp) => (
          <div key={exp.id}>
            <div className="flex items-baseline justify-between gap-3">
              <p className={`${s.itemTitleClass} text-neutral-900`}>
                {exp.role || "Role"}
                {exp.company.trim() && <span className="font-normal"> — {exp.company}</span>}
              </p>
              <p className={`${s.itemMetaClass} shrink-0 text-neutral-600`}>
                {dateRange(exp.startDate, exp.endDate, exp.current)}
              </p>
            </div>
            {exp.location.trim() && (
              <p className={`${s.itemMetaClass} text-neutral-500`}>{exp.location}</p>
            )}
            {exp.bullets.some((b) => b.text.trim()) && (
              <ul className="mt-[4px] list-disc space-y-[2px] pl-[16px]">
                {exp.bullets
                  .filter((b) => b.text.trim())
                  .map((b) => (
                    <li key={b.id} className={`${s.bulletClass} text-neutral-800`}>
                      {b.text}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
});

const EducationBlock = memo(function EducationBlock({
  items,
  s,
}: {
  items: EducationItem[];
  s: TemplateStyle;
}) {
  const visible = items.filter((e) => e.school.trim() || e.degree.trim());
  if (visible.length === 0) return null;
  return (
    <section className={s.sectionGap}>
      <h2 className={s.sectionTitleClass} style={{ color: s.accent }}>
        {SECTION_LABELS.education}
      </h2>
      <div className="space-y-[6px]">
        {visible.map((edu) => (
          <div key={edu.id} className="flex items-baseline justify-between gap-3">
            <div>
              <p className={`${s.itemTitleClass} text-neutral-900`}>{edu.school || "School"}</p>
              <p className={`${s.bodyClass} text-neutral-700`}>
                {[edu.degree, edu.field].filter(Boolean).join(", ")}
                {edu.gpa.trim() && ` — GPA ${edu.gpa}`}
              </p>
              {edu.notes.trim() && <p className={`${s.bodyClass} text-neutral-600`}>{edu.notes}</p>}
            </div>
            <p className={`${s.itemMetaClass} shrink-0 text-neutral-600`}>
              {[edu.startDate.trim(), edu.endDate.trim()].filter(Boolean).join(" – ")}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
});

const SkillsBlock = memo(function SkillsBlock({ items, s }: { items: SkillGroup[]; s: TemplateStyle }) {
  const visible = items.filter((g) => g.skills.trim());
  if (visible.length === 0) return null;
  return (
    <section className={s.sectionGap}>
      <h2 className={s.sectionTitleClass} style={{ color: s.accent }}>
        {SECTION_LABELS.skills}
      </h2>
      <div className="space-y-[2px]">
        {visible.map((g) => (
          <p key={g.id} className={`${s.bodyClass} text-neutral-800`}>
            {g.category.trim() && <span className="font-bold">{g.category}: </span>}
            {g.skills}
          </p>
        ))}
      </div>
    </section>
  );
});

const ProjectsBlock = memo(function ProjectsBlock({ items, s }: { items: ProjectItem[]; s: TemplateStyle }) {
  const visible = items.filter((p) => p.name.trim() || p.description.trim());
  if (visible.length === 0) return null;
  return (
    <section className={s.sectionGap}>
      <h2 className={s.sectionTitleClass} style={{ color: s.accent }}>
        {SECTION_LABELS.projects}
      </h2>
      <div className="space-y-[8px]">
        {visible.map((proj) => (
          <div key={proj.id}>
            <p className={`${s.itemTitleClass} text-neutral-900`}>
              {proj.name || "Project"}
              {proj.link.trim() && (
                <span className={`${s.itemMetaClass} font-normal text-neutral-600`}> — {proj.link}</span>
              )}
            </p>
            {proj.description.trim() && (
              <p className={`${s.bodyClass} text-neutral-800`}>{proj.description}</p>
            )}
            {proj.bullets.some((b) => b.text.trim()) && (
              <ul className="mt-[3px] list-disc space-y-[2px] pl-[16px]">
                {proj.bullets
                  .filter((b) => b.text.trim())
                  .map((b) => (
                    <li key={b.id} className={`${s.bulletClass} text-neutral-800`}>
                      {b.text}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
});

const CertificationsBlock = memo(function CertificationsBlock({
  items,
  s,
}: {
  items: CertificationItem[];
  s: TemplateStyle;
}) {
  const visible = items.filter((c) => c.name.trim());
  if (visible.length === 0) return null;
  return (
    <section className={s.sectionGap}>
      <h2 className={s.sectionTitleClass} style={{ color: s.accent }}>
        {SECTION_LABELS.certifications}
      </h2>
      <div className="space-y-[2px]">
        {visible.map((cert) => (
          <p key={cert.id} className={`${s.bodyClass} text-neutral-800`}>
            <span className="font-bold">{cert.name}</span>
            {cert.issuer.trim() && ` — ${cert.issuer}`}
            {cert.date.trim() && `, ${cert.date}`}
          </p>
        ))}
      </div>
    </section>
  );
});

/* --------------------------------- Document -------------------------------- */

export function ResumeDocument({ resume }: { resume: Resume }) {
  const s = STYLES[resume.template];

  const sections: Record<SectionKey, React.ReactNode> = {
    summary: <SummaryBlock key="summary" summary={resume.summary} s={s} />,
    experience: <ExperienceBlock key="experience" items={resume.experience} s={s} />,
    education: <EducationBlock key="education" items={resume.education} s={s} />,
    skills: <SkillsBlock key="skills" items={resume.skills} s={s} />,
    projects: <ProjectsBlock key="projects" items={resume.projects} s={s} />,
    certifications: <CertificationsBlock key="certifications" items={resume.certifications} s={s} />,
  };

  return (
    <div className={`${s.fontClass} ${s.pagePadding} h-full w-full bg-white text-neutral-900`}>
      <Header contact={resume.contact} s={s} />
      {resume.sectionOrder.map((key) => sections[key])}
    </div>
  );
}
