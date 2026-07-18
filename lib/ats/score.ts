import { Resume } from "@/types/resume";

export type IssueSeverity = "critical" | "warning" | "info";

export interface AtsIssue {
  id: string;
  severity: IssueSeverity;
  title: string;
  /** Explains WHY this hurts ATS parsing, not just that it does. */
  explanation: string;
  section?: string;
}

export interface AtsCategory {
  key: string;
  label: string;
  score: number;
  max: number;
}

export interface AtsReport {
  total: number;
  categories: AtsCategory[];
  issues: AtsIssue[];
  wordCount: number;
}

const ACTION_VERBS = new Set([
  "achieved", "accelerated", "architected", "automated", "built", "boosted",
  "created", "cut", "delivered", "designed", "developed", "directed", "drove",
  "eliminated", "engineered", "established", "expanded", "generated", "grew",
  "implemented", "improved", "increased", "initiated", "launched", "led",
  "managed", "mentored", "migrated", "optimized", "orchestrated", "overhauled",
  "owned", "pioneered", "produced", "reduced", "redesigned", "refactored",
  "resolved", "scaled", "shipped", "spearheaded", "streamlined", "transformed",
]);

const WEAK_OPENERS = [
  "responsible for", "worked on", "helped with", "helped to", "duties included",
  "tasked with", "assisted with", "was involved in", "participated in",
];

const HAS_NUMBER = /\d/;

function allBullets(resume: Resume): { text: string; section: string }[] {
  const out: { text: string; section: string }[] = [];
  for (const exp of resume.experience) {
    for (const b of exp.bullets) {
      if (b.text.trim()) out.push({ text: b.text.trim(), section: exp.role || exp.company || "Experience" });
    }
  }
  for (const proj of resume.projects) {
    for (const b of proj.bullets) {
      if (b.text.trim()) out.push({ text: b.text.trim(), section: proj.name || "Projects" });
    }
  }
  return out;
}

export function resumePlainText(resume: Resume): string {
  const parts: string[] = [
    resume.contact.fullName,
    resume.contact.headline,
    resume.summary,
  ];
  for (const e of resume.experience) {
    parts.push(e.role, e.company, ...e.bullets.map((b) => b.text));
  }
  for (const e of resume.education) {
    parts.push(e.school, e.degree, e.field, e.notes);
  }
  for (const s of resume.skills) {
    parts.push(s.category, s.skills);
  }
  for (const p of resume.projects) {
    parts.push(p.name, p.description, ...p.bullets.map((b) => b.text));
  }
  for (const c of resume.certifications) {
    parts.push(c.name, c.issuer);
  }
  return parts.filter(Boolean).join("\n");
}

export function computeAtsScore(resume: Resume): AtsReport {
  const issues: AtsIssue[] = [];

  /* ---------------- Contact parseability (20) ---------------- */
  let contact = 0;
  const c = resume.contact;
  if (c.fullName.trim()) contact += 5;
  else
    issues.push({
      id: "no-name",
      severity: "critical",
      title: "Missing full name",
      explanation:
        "ATS parsers map the first prominent text line to the candidate name field. Without it, your application may be filed as 'Unknown' and never surface in recruiter searches.",
      section: "Contact",
    });

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim());
  if (emailOk) contact += 6;
  else
    issues.push({
      id: "bad-email",
      severity: "critical",
      title: c.email.trim() ? "Email looks invalid" : "Missing email address",
      explanation:
        "Email is the primary key most ATS systems use to identify and contact candidates. A missing or malformed address can cause the parser to reject the contact block entirely.",
      section: "Contact",
    });

  if (c.phone.trim().replace(/\D/g, "").length >= 7) contact += 4;
  else
    issues.push({
      id: "no-phone",
      severity: "warning",
      title: "Missing phone number",
      explanation:
        "Recruiters often filter for candidates with complete contact info. A parseable phone number (digits with standard separators) fills a required ATS field.",
      section: "Contact",
    });

  if (c.location.trim()) contact += 3;
  else
    issues.push({
      id: "no-location",
      severity: "info",
      title: "Missing location",
      explanation:
        "Many ATS queries filter by city or region. 'City, State' is enough — a full street address is unnecessary and outdated.",
      section: "Contact",
    });

  if (c.linkedin.trim() || c.website.trim()) contact += 2;

  /* ---------------- Section structure (20) ---------------- */
  let structure = 0;
  const hasExperience = resume.experience.some((e) => e.company.trim() || e.role.trim());
  const hasEducation = resume.education.some((e) => e.school.trim());
  const hasSkills = resume.skills.some((s) => s.skills.trim());
  const hasSummary = resume.summary.trim().length > 0;

  if (hasExperience) structure += 8;
  else
    issues.push({
      id: "no-experience",
      severity: "critical",
      title: "No work experience entries",
      explanation:
        "The Experience section is the primary source of keywords and chronology that ATS ranking algorithms score. Resumes without one are often auto-filtered.",
      section: "Experience",
    });

  if (hasEducation) structure += 4;
  else
    issues.push({
      id: "no-education",
      severity: "warning",
      title: "No education entries",
      explanation:
        "Many ATS setups have a required education field; leaving it empty can fail knock-out screening questions automatically.",
      section: "Education",
    });

  if (hasSkills) structure += 5;
  else
    issues.push({
      id: "no-skills",
      severity: "warning",
      title: "No skills section",
      explanation:
        "A dedicated skills section gives the ATS a dense, unambiguous keyword block. Skills buried only in prose match less reliably against job requirements.",
      section: "Skills",
    });

  if (hasSummary) structure += 3;
  else
    issues.push({
      id: "no-summary",
      severity: "info",
      title: "No professional summary",
      explanation:
        "A 2–3 sentence summary near the top raises keyword density where both parsers and recruiters look first (the top third of page one).",
      section: "Summary",
    });

  /* ---------------- Content quality (30) ---------------- */
  let content = 0;
  const bullets = allBullets(resume);

  if (bullets.length > 0) {
    content += 6;

    const quantified = bullets.filter((b) => HAS_NUMBER.test(b.text)).length;
    const quantRatio = quantified / bullets.length;
    content += Math.round(quantRatio * 10);
    if (quantRatio < 0.4 && bullets.length >= 3)
      issues.push({
        id: "few-numbers",
        severity: "warning",
        title: `Only ${quantified} of ${bullets.length} bullets include numbers`,
        explanation:
          "Quantified results ('cut latency 40%', 'managed $2M budget') survive parsing as concrete tokens and score higher in both automated ranking and human review. Aim for numbers in at least half your bullets.",
      });

    const strongStarts = bullets.filter((b) => {
      const first = b.text.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "");
      return ACTION_VERBS.has(first);
    }).length;
    content += Math.round((strongStarts / bullets.length) * 8);

    const weak = bullets.filter((b) =>
      WEAK_OPENERS.some((w) => b.text.toLowerCase().startsWith(w))
    );
    if (weak.length > 0)
      issues.push({
        id: "weak-openers",
        severity: "warning",
        title: `${weak.length} bullet${weak.length > 1 ? "s start" : " starts"} with a weak phrase`,
        explanation:
          "Phrases like 'responsible for' or 'worked on' describe duties, not outcomes. ATS keyword matchers and recruiters both favor bullets that lead with an action verb ('Led', 'Built', 'Reduced'). Use the AI rewrite to fix these in one click.",
      });

    const tooLong = bullets.filter((b) => b.text.length > 260);
    if (tooLong.length > 0)
      issues.push({
        id: "long-bullets",
        severity: "info",
        title: `${tooLong.length} bullet${tooLong.length > 1 ? "s are" : " is"} very long`,
        explanation:
          "Bullets over ~2 lines get truncated in some ATS candidate views and lose the reader. Keep each to one focused achievement under ~220 characters.",
      });
    if (tooLong.length === 0) content += 3;

    const avgLen = bullets.reduce((a, b) => a + b.text.length, 0) / bullets.length;
    if (avgLen >= 40) content += 3;
    else
      issues.push({
        id: "thin-bullets",
        severity: "info",
        title: "Bullets are very short",
        explanation:
          "One-fragment bullets ('Wrote code') carry almost no matchable keywords. Add the what, how, and measurable outcome.",
      });
  } else if (hasExperience || resume.projects.length > 0) {
    issues.push({
      id: "no-bullets",
      severity: "critical",
      title: "No bullet points written",
      explanation:
        "Bullets carry nearly all of a resume's rankable keywords. An entry with a title but no bullets contributes almost nothing to your ATS match score.",
    });
  }

  /* ---------------- Formatting safety (15) ---------------- */
  // Every ResumeForge template is single-column, standard-font, and image-free by design,
  // so these points are guaranteed — but we surface them so users learn what matters.
  const formatting = 15;
  issues.push({
    id: "format-safe",
    severity: "info",
    title: "Layout is ATS-safe by design",
    explanation:
      "Single column, no tables, no text boxes, no images, standard fonts, and contact info in the document body (never in a header/footer, which many parsers skip entirely). Exported PDFs keep real selectable text.",
  });

  /* ---------------- Length & density (15) ---------------- */
  let length = 0;
  const text = resumePlainText(resume);
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  if (wordCount >= 300 && wordCount <= 900) length = 15;
  else if (wordCount >= 150) {
    length = 9;
    if (wordCount > 900)
      issues.push({
        id: "too-long",
        severity: "warning",
        title: `Resume is long (${wordCount} words)`,
        explanation:
          "Beyond ~900 words (roughly 2 pages) keyword density per section drops and recruiters skim. Cut older or less relevant entries.",
      });
    else
      issues.push({
        id: "bit-short",
        severity: "info",
        title: `Resume is on the short side (${wordCount} words)`,
        explanation:
          "Under ~300 words there is usually not enough content to match a job description's requirement list. Expand your strongest roles with more achievement bullets.",
      });
  } else if (wordCount > 0) {
    length = 3;
    issues.push({
      id: "too-short",
      severity: "critical",
      title: "Not enough content to rank",
      explanation:
        "ATS ranking compares your text against the job description. With very little text, even a perfect candidate scores near zero. Fill in your experience — the AI assistant can draft bullets from a plain-language description.",
    });
  }

  const categories: AtsCategory[] = [
    { key: "contact", label: "Contact parseability", score: contact, max: 20 },
    { key: "structure", label: "Section structure", score: structure, max: 20 },
    { key: "content", label: "Content strength", score: Math.min(content, 30), max: 30 },
    { key: "formatting", label: "Formatting safety", score: formatting, max: 15 },
    { key: "length", label: "Length & density", score: length, max: 15 },
  ];

  const total = categories.reduce((a, cat) => a + cat.score, 0);

  const severityRank: Record<IssueSeverity, number> = { critical: 0, warning: 1, info: 2 };
  issues.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return { total, categories, issues, wordCount };
}
