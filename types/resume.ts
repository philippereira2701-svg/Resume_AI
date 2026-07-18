import { z } from "zod";

/* ---------------------------------- IDs ---------------------------------- */

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/* -------------------------------- Schemas -------------------------------- */

export const contactSchema = z.object({
  fullName: z.string().default(""),
  headline: z.string().default(""),
  email: z.string().default(""),
  phone: z.string().default(""),
  location: z.string().default(""),
  website: z.string().default(""),
  linkedin: z.string().default(""),
});

export const bulletSchema = z.object({
  id: z.string(),
  text: z.string().default(""),
});

export const experienceItemSchema = z.object({
  id: z.string(),
  company: z.string().default(""),
  role: z.string().default(""),
  location: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  current: z.boolean().default(false),
  bullets: z.array(bulletSchema).default([]),
});

export const educationItemSchema = z.object({
  id: z.string(),
  school: z.string().default(""),
  degree: z.string().default(""),
  field: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  gpa: z.string().default(""),
  notes: z.string().default(""),
});

export const skillGroupSchema = z.object({
  id: z.string(),
  category: z.string().default(""),
  skills: z.string().default(""),
});

export const projectItemSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  link: z.string().default(""),
  description: z.string().default(""),
  bullets: z.array(bulletSchema).default([]),
});

export const certificationItemSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  issuer: z.string().default(""),
  date: z.string().default(""),
});

export const SECTION_KEYS = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
] as const;

export const sectionKeySchema = z.enum(SECTION_KEYS);
export type SectionKey = z.infer<typeof sectionKeySchema>;

export const TEMPLATE_IDS = ["meridian", "atlas", "slate"] as const;
export const templateIdSchema = z.enum(TEMPLATE_IDS);
export type TemplateId = z.infer<typeof templateIdSchema>;

export const resumeSchema = z.object({
  id: z.string(),
  contact: contactSchema,
  summary: z.string().default(""),
  experience: z.array(experienceItemSchema).default([]),
  education: z.array(educationItemSchema).default([]),
  skills: z.array(skillGroupSchema).default([]),
  projects: z.array(projectItemSchema).default([]),
  certifications: z.array(certificationItemSchema).default([]),
  sectionOrder: z.array(sectionKeySchema).default([...SECTION_KEYS]),
  template: templateIdSchema.default("meridian"),
  updatedAt: z.number().default(0),
});

/* --------------------------------- Types --------------------------------- */

export type Contact = z.infer<typeof contactSchema>;
export type Bullet = z.infer<typeof bulletSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
export type CertificationItem = z.infer<typeof certificationItemSchema>;
export type Resume = z.infer<typeof resumeSchema>;

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: "Professional Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
};

/* -------------------------------- Factories ------------------------------- */

export function emptyBullet(text = ""): Bullet {
  return { id: uid(), text };
}

export function emptyExperience(): ExperienceItem {
  return {
    id: uid(),
    company: "",
    role: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    bullets: [emptyBullet()],
  };
}

export function emptyEducation(): EducationItem {
  return {
    id: uid(),
    school: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
    gpa: "",
    notes: "",
  };
}

export function emptySkillGroup(): SkillGroup {
  return { id: uid(), category: "", skills: "" };
}

export function emptyProject(): ProjectItem {
  return { id: uid(), name: "", link: "", description: "", bullets: [] };
}

export function emptyCertification(): CertificationItem {
  return { id: uid(), name: "", issuer: "", date: "" };
}

export function emptyResume(): Resume {
  return {
    id: uid(),
    contact: {
      fullName: "",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    sectionOrder: [...SECTION_KEYS],
    template: "meridian",
    updatedAt: Date.now(),
  };
}

/** Demo data used by the "Load example" empty-state action. */
export function sampleResume(): Resume {
  return {
    ...emptyResume(),
    contact: {
      fullName: "Maya Krishnan",
      headline: "Senior Product Engineer",
      email: "maya.krishnan@email.com",
      phone: "+1 (415) 555-0198",
      location: "San Francisco, CA",
      website: "mayak.dev",
      linkedin: "linkedin.com/in/mayakrishnan",
    },
    summary:
      "Product-focused software engineer with 7 years of experience shipping consumer web applications at scale. Led frontend architecture for a platform serving 4M monthly users, cutting page load times by 45%. Known for pairing strong systems thinking with careful attention to user experience.",
    experience: [
      {
        id: uid(),
        company: "Northwind Labs",
        role: "Senior Software Engineer",
        location: "San Francisco, CA",
        startDate: "Mar 2022",
        endDate: "",
        current: true,
        bullets: [
          emptyBullet(
            "Led migration of a legacy monolith to a modular Next.js architecture, reducing deploy times from 40 to 6 minutes and enabling 3x more frequent releases"
          ),
          emptyBullet(
            "Designed and shipped a real-time collaboration feature adopted by 60% of active teams within 2 months of launch"
          ),
          emptyBullet(
            "Mentored 4 mid-level engineers through promotion cycles; established frontend code review standards adopted org-wide"
          ),
        ],
      },
      {
        id: uid(),
        company: "Brightpath",
        role: "Software Engineer",
        location: "Remote",
        startDate: "Jun 2019",
        endDate: "Feb 2022",
        current: false,
        bullets: [
          emptyBullet(
            "Built a customer analytics dashboard processing 2M events daily using React, TypeScript, and PostgreSQL"
          ),
          emptyBullet(
            "Reduced checkout abandonment by 18% by redesigning the payment flow and instrumenting funnel analytics"
          ),
        ],
      },
    ],
    education: [
      {
        id: uid(),
        school: "University of California, Berkeley",
        degree: "B.S.",
        field: "Computer Science",
        startDate: "2013",
        endDate: "2017",
        gpa: "3.8",
        notes: "",
      },
    ],
    skills: [
      {
        id: uid(),
        category: "Languages",
        skills: "TypeScript, JavaScript, Python, SQL",
      },
      {
        id: uid(),
        category: "Frameworks",
        skills: "React, Next.js, Node.js, Express, Tailwind CSS",
      },
      {
        id: uid(),
        category: "Tools",
        skills: "PostgreSQL, Redis, Docker, AWS, Vercel, GitHub Actions",
      },
    ],
    projects: [
      {
        id: uid(),
        name: "OpenShelf",
        link: "github.com/mayak/openshelf",
        description: "Open-source library inventory system used by 40+ community libraries",
        bullets: [
          emptyBullet(
            "Architected offline-first sync engine handling concurrent edits across unreliable connections"
          ),
        ],
      },
    ],
    certifications: [
      {
        id: uid(),
        name: "AWS Certified Solutions Architect – Associate",
        issuer: "Amazon Web Services",
        date: "2023",
      },
    ],
    updatedAt: Date.now(),
  };
}
