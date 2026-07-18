import { Resume } from "@/types/resume";

/**
 * Compact digest of the resume for the AI summary prompt — sends only what
 * matters (roles, top bullets, skills) instead of the entire resume JSON.
 */
export function buildSummaryDigest(resume: Resume): string {
  const lines: string[] = [];

  if (resume.contact.headline.trim()) lines.push(`Headline: ${resume.contact.headline}`);

  for (const exp of resume.experience.slice(0, 4)) {
    if (!exp.role.trim() && !exp.company.trim()) continue;
    const range = [exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join("–");
    lines.push(`${exp.role || "Role"} at ${exp.company || "company"}${range ? ` (${range})` : ""}`);
    for (const b of exp.bullets.slice(0, 2)) {
      if (b.text.trim()) lines.push(`  - ${b.text}`);
    }
  }

  const skills = resume.skills
    .map((g) => g.skills)
    .filter(Boolean)
    .join(", ");
  if (skills) lines.push(`Skills: ${skills.slice(0, 300)}`);

  const edu = resume.education[0];
  if (edu?.school.trim()) {
    lines.push(`Education: ${[edu.degree, edu.field].filter(Boolean).join(" in ")}, ${edu.school}`);
  }

  return lines.join("\n").slice(0, 2000);
}

export function hasSummarySource(resume: Resume): boolean {
  return (
    resume.experience.some((e) => e.role.trim() || e.bullets.some((b) => b.text.trim())) ||
    resume.skills.some((g) => g.skills.trim())
  );
}
