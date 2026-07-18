import { TemplateId } from "@/types/resume";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  description: string;
  /** ATS-safe font family used in preview + exports. */
  font: "serif" | "sans";
  accent: string;
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "meridian",
    name: "Meridian",
    description: "Classic serif with hairline rules. Timeless, reads beautifully in print.",
    font: "serif",
    accent: "#1a1a1a",
  },
  {
    id: "atlas",
    name: "Atlas",
    description: "Modern sans-serif with a restrained evergreen accent on headings.",
    font: "sans",
    accent: "#1f5c50",
  },
  {
    id: "slate",
    name: "Slate",
    description: "Compact and dense. Fits more content per page without feeling cramped.",
    font: "sans",
    accent: "#333d47",
  },
];

export function getTemplate(id: TemplateId): TemplateMeta {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
