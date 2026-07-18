import { Resume, SECTION_LABELS, SectionKey } from "@/types/resume";

function line(char: string, len = 60): string {
  return char.repeat(len);
}

/**
 * Plain-text export — the most conservative format. Some ATS pipelines parse
 * text-only, and this doubles as a sanity check of the parse order.
 */
export function resumeToPlainText(resume: Resume): string {
  const out: string[] = [];
  const c = resume.contact;

  if (c.fullName) out.push(c.fullName.toUpperCase());
  if (c.headline) out.push(c.headline);
  const contactLine = [c.email, c.phone, c.location, c.linkedin, c.website]
    .filter(Boolean)
    .join(" | ");
  if (contactLine) out.push(contactLine);
  out.push("");

  const sections: Record<SectionKey, () => void> = {
    summary: () => {
      if (!resume.summary.trim()) return;
      out.push(SECTION_LABELS.summary.toUpperCase(), line("="), resume.summary.trim(), "");
    },
    experience: () => {
      const items = resume.experience.filter((e) => e.company || e.role);
      if (items.length === 0) return;
      out.push(SECTION_LABELS.experience.toUpperCase(), line("="));
      for (const e of items) {
        const dates = [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" - ");
        out.push([e.role, e.company].filter(Boolean).join(", ") + (dates ? ` (${dates})` : ""));
        if (e.location) out.push(e.location);
        for (const b of e.bullets) {
          if (b.text.trim()) out.push(`* ${b.text.trim()}`);
        }
        out.push("");
      }
    },
    education: () => {
      const items = resume.education.filter((e) => e.school);
      if (items.length === 0) return;
      out.push(SECTION_LABELS.education.toUpperCase(), line("="));
      for (const e of items) {
        const dates = [e.startDate, e.endDate].filter(Boolean).join(" - ");
        out.push(
          [
            [e.degree, e.field].filter(Boolean).join(" in "),
            e.school,
            e.gpa ? `GPA ${e.gpa}` : "",
            dates,
          ]
            .filter(Boolean)
            .join(", ")
        );
        if (e.notes) out.push(e.notes);
      }
      out.push("");
    },
    skills: () => {
      const items = resume.skills.filter((g) => g.skills.trim());
      if (items.length === 0) return;
      out.push(SECTION_LABELS.skills.toUpperCase(), line("="));
      for (const g of items) {
        out.push(g.category ? `${g.category}: ${g.skills}` : g.skills);
      }
      out.push("");
    },
    projects: () => {
      const items = resume.projects.filter((p) => p.name || p.description);
      if (items.length === 0) return;
      out.push(SECTION_LABELS.projects.toUpperCase(), line("="));
      for (const p of items) {
        out.push([p.name, p.link].filter(Boolean).join(" - "));
        if (p.description) out.push(p.description);
        for (const b of p.bullets) {
          if (b.text.trim()) out.push(`* ${b.text.trim()}`);
        }
        out.push("");
      }
    },
    certifications: () => {
      const items = resume.certifications.filter((c) => c.name);
      if (items.length === 0) return;
      out.push(SECTION_LABELS.certifications.toUpperCase(), line("="));
      for (const cert of items) {
        out.push([cert.name, cert.issuer, cert.date].filter(Boolean).join(", "));
      }
      out.push("");
    },
  };

  for (const key of resume.sectionOrder) sections[key]();

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
