import { Resume } from "@/types/resume";
import { resumePlainText } from "./score";

export interface KeywordMatch {
  keyword: string;
  inResume: boolean;
  /** How often it appears in the job description — a rough importance proxy. */
  weight: number;
}

const STOPWORDS = new Set(
  `a an and are as at be been being but by can could did do does doing for from had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with you your yours
about above after again against all am any because before below between both down during each few further he'd he'll he's here's how's i'd i'll i'm i've it's let's ought she'd she'll she's that's there's they'd they'll they're they've wasn't we'd we'll we're we've weren't what's when's where's who's why's won't would wouldn't you'd you'll you're you've
job description role candidate candidates position team company work working experience experienced years year ability able strong excellent good great new help must plus bonus preferred required requirements responsibilities qualifications benefits salary location remote hybrid onsite apply application equal opportunity employer including include includes etc will's day day-to-day looking join us our`
    .split(/\s+/)
    .filter(Boolean)
);

/**
 * Curated dictionary of multi-word technical/professional terms so phrases like
 * "machine learning" match as one keyword instead of two noise tokens.
 */
const PHRASES = [
  "machine learning", "deep learning", "data science", "data engineering",
  "data analysis", "data visualization", "natural language processing",
  "computer vision", "artificial intelligence", "large language models",
  "prompt engineering", "software engineering", "software development",
  "web development", "full stack", "front end", "back end", "user experience",
  "user interface", "product management", "project management",
  "program management", "agile methodologies", "scrum master",
  "continuous integration", "continuous delivery", "ci/cd", "unit testing",
  "integration testing", "test driven development", "version control",
  "code review", "system design", "distributed systems", "microservices",
  "rest apis", "restful apis", "graphql apis", "cloud computing",
  "cloud infrastructure", "infrastructure as code", "site reliability",
  "customer success", "customer service", "stakeholder management",
  "cross functional", "problem solving", "communication skills",
  "supply chain", "digital marketing", "content marketing", "seo",
  "social media", "financial analysis", "financial modeling", "risk management",
  "quality assurance", "business intelligence", "business analysis",
  "google cloud", "google analytics", "power bi", "react native",
  "next.js", "node.js", "vue.js", "spring boot", "ruby on rails",
  "objective c", "visual basic", "sql server", "github actions",
];

const KNOWN_TERMS = new Set([
  "javascript", "typescript", "python", "java", "kotlin", "swift", "golang",
  "go", "rust", "ruby", "php", "scala", "perl", "matlab", "sql", "nosql", "c",
  "c++", "c#", "html", "css", "sass", "react", "angular", "vue", "svelte",
  "nextjs", "django", "flask", "fastapi", "laravel", "rails", "express",
  "nestjs", "graphql", "rest", "grpc", "postgresql", "postgres", "mysql",
  "mongodb", "redis", "elasticsearch", "cassandra", "dynamodb", "sqlite",
  "kafka", "rabbitmq", "spark", "hadoop", "airflow", "dbt", "snowflake",
  "databricks", "tableau", "looker", "excel", "aws", "azure", "gcp", "docker",
  "kubernetes", "terraform", "ansible", "jenkins", "git", "github", "gitlab",
  "linux", "bash", "nginx", "figma", "sketch", "jira", "confluence", "slack",
  "salesforce", "hubspot", "sap", "oracle", "pandas", "numpy", "scikit-learn",
  "pytorch", "tensorflow", "keras", "opencv", "llm", "genai", "api", "apis",
  "sdk", "oauth", "saml", "devops", "sre", "agile", "scrum", "kanban", "etl",
  "elt", "ux", "ui", "b2b", "b2c", "saas", "crm", "erp", "kpi", "kpis", "roi",
  "a/b", "analytics", "automation", "leadership", "mentoring", "budgeting",
  "forecasting", "negotiation", "compliance", "gdpr", "hipaa", "soc2",
  "accessibility", "wcag", "localization", "observability", "telemetry",
  "prometheus", "grafana", "datadog", "splunk", "vercel", "netlify", "stripe",
  "twilio", "webrtc", "websockets", "redux", "zustand", "tailwind", "webpack",
  "vite", "babel", "eslint", "jest", "cypress", "playwright", "selenium",
  "swiftui", "flutter", "android", "ios", "unity", "blockchain", "solidity",
]);

function normalize(text: string): string {
  return text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
}

/**
 * Extract ranked keywords from a job description. Pure local logic — works
 * offline and costs nothing; the AI route can refine this list when available.
 */
export function extractKeywordsLocal(jobDescription: string, limit = 30): { keyword: string; weight: number }[] {
  const text = normalize(jobDescription);
  const counts = new Map<string, number>();

  for (const phrase of PHRASES) {
    const matches = text.split(phrase).length - 1;
    if (matches > 0) counts.set(phrase, matches + 1); // phrase bonus
  }

  const tokens = text.split(/[^a-z0-9+#./-]+/).filter(Boolean);
  for (const raw of tokens) {
    const token = raw.replace(/^[./-]+|[./-]+$/g, "");
    if (!token || token.length < 2) continue;
    if (STOPWORDS.has(token)) continue;
    if (/^\d+$/.test(token)) continue;

    const isKnown = KNOWN_TERMS.has(token);
    // Unknown generic words need length + frequency to qualify; known tech terms always count.
    if (!isKnown && token.length < 4) continue;

    counts.set(token, (counts.get(token) ?? 0) + (isKnown ? 2 : 1));
  }

  const matchedPhrases = [...counts.keys()].filter((k) => k.includes(" "));

  return [...counts.entries()]
    .filter(([word, count]) => KNOWN_TERMS.has(word) || PHRASES.includes(word) || count >= 2)
    // Drop single tokens already covered by a matched phrase ("rest" vs "rest apis").
    .filter(
      ([word]) =>
        word.includes(" ") ||
        !matchedPhrases.some((phrase) => phrase.split(/[\s/]+/).includes(word))
    )
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([keyword, weight]) => ({ keyword, weight }));
}

export function matchKeywords(
  resume: Resume,
  keywords: { keyword: string; weight: number }[]
): KeywordMatch[] {
  const resumeText = normalize(resumePlainText(resume));
  return keywords.map(({ keyword, weight }) => ({
    keyword,
    weight,
    inResume: resumeText.includes(keyword.toLowerCase()),
  }));
}

export function matchScore(matches: KeywordMatch[]): number {
  const totalWeight = matches.reduce((a, m) => a + m.weight, 0);
  if (totalWeight === 0) return 0;
  const hit = matches.filter((m) => m.inResume).reduce((a, m) => a + m.weight, 0);
  return Math.round((hit / totalWeight) * 100);
}
