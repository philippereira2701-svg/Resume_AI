export const TONES = ["impactful", "concise", "executive", "entry-level"] as const;
export type Tone = (typeof TONES)[number];

export const TONE_LABELS: Record<Tone, string> = {
  impactful: "Impactful",
  concise: "Concise",
  executive: "Executive",
  "entry-level": "Entry-level",
};

const TONE_GUIDANCE: Record<Tone, string> = {
  impactful: "Lead with strong action verbs and measurable outcomes.",
  concise: "Maximum brevity. Cut every non-essential word. Under 15 words per bullet where possible.",
  executive: "Senior leadership framing: strategy, scope, budget, team size, business outcomes.",
  "entry-level": "Honest early-career framing: emphasize skills, coursework, initiative, and transferable results. Never inflate.",
};

export type AIAction = "rewrite-bullet" | "generate-bullets" | "summary" | "extract-keywords";

/**
 * System prompts are static per action so provider-side prompt caching can reuse them.
 * User prompts only carry the relevant section data, never the whole resume.
 */
export const SYSTEM_PROMPTS: Record<AIAction, string> = {
  "rewrite-bullet": `You are an expert resume writer specializing in ATS-optimized content.
Rewrite the given resume bullet as ONE stronger bullet:
- Start with a past-tense action verb (present tense for current roles if indicated)
- Include or preserve quantified results; never invent specific numbers not implied by the input
- Remove weak phrases (responsible for, worked on, helped with)
- Keep it under 220 characters, plain text, no bullet symbol, no quotes, no commentary
Output ONLY the rewritten bullet text.`,

  "generate-bullets": `You are an expert resume writer specializing in ATS-optimized content.
The user describes what they did in a role in plain language. Generate 4 distinct resume bullet options:
- Each starts with a strong action verb
- Include plausible placeholders in [brackets] where a metric belongs, e.g. "[X]%" — never fabricate exact numbers
- Each under 220 characters, keyword-rich, plain text
Output ONLY the bullets, one per line, no numbering, no bullet symbols, no commentary.`,

  summary: `You are an expert resume writer.
Write a professional summary (2-3 sentences, 40-70 words) from the provided experience and skills digest:
- Third person implied, no "I"
- Open with role identity and years of experience if derivable
- Weave in 2-3 top skills and one concrete achievement
Output ONLY the summary text, no quotes, no commentary.`,

  "extract-keywords": `You extract ATS keywords from job descriptions.
Return a JSON array of the 15-25 most important skills, tools, and qualifications a resume should contain for this job, ranked by importance. Lowercase. Multi-word phrases allowed.
Output ONLY valid JSON: [{"keyword": "...", "weight": 3}] where weight is 1-5 importance.`,
};

export interface RewriteBulletPayload {
  bullet: string;
  role?: string;
  tone: Tone;
}

export interface GenerateBulletsPayload {
  description: string;
  role?: string;
  tone: Tone;
}

export interface SummaryPayload {
  digest: string;
  tone: Tone;
}

export interface ExtractKeywordsPayload {
  jobDescription: string;
}

export function buildUserPrompt(action: AIAction, payload: unknown): string {
  switch (action) {
    case "rewrite-bullet": {
      const p = payload as RewriteBulletPayload;
      return [
        `Tone: ${p.tone}. ${TONE_GUIDANCE[p.tone]}`,
        p.role ? `Role context: ${p.role}` : "",
        `Bullet to rewrite: ${p.bullet}`,
      ]
        .filter(Boolean)
        .join("\n");
    }
    case "generate-bullets": {
      const p = payload as GenerateBulletsPayload;
      return [
        `Tone: ${p.tone}. ${TONE_GUIDANCE[p.tone]}`,
        p.role ? `Role: ${p.role}` : "",
        `What they did: ${p.description}`,
      ]
        .filter(Boolean)
        .join("\n");
    }
    case "summary": {
      const p = payload as SummaryPayload;
      return [`Tone: ${p.tone}. ${TONE_GUIDANCE[p.tone]}`, `Resume digest:\n${p.digest}`].join("\n");
    }
    case "extract-keywords": {
      const p = payload as ExtractKeywordsPayload;
      // Truncate very long JDs — the useful keywords are almost always in the first ~6k chars.
      return `Job description:\n${p.jobDescription.slice(0, 6000)}`;
    }
  }
}
