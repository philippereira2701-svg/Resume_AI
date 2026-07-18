import Link from "next/link";
import {
  ArrowRight,
  FileDown,
  Gauge,
  ShieldCheck,
  Sparkles,
  Target,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI that writes like a resume coach",
    body: "Describe what you did in plain words. Get quantified, action-led bullets streamed back in seconds — with a tone dial from entry-level to executive.",
  },
  {
    icon: Gauge,
    title: "A real ATS score, not a vibe",
    body: "A 0–100 score built from parseability rules: contact fields, section structure, keyword density, bullet strength. Every flag explains why it matters.",
  },
  {
    icon: Target,
    title: "Match the job you actually want",
    body: "Paste a job description. See exactly which keywords its screening will look for, which ones you're missing, and add them in one click.",
  },
  {
    icon: ShieldCheck,
    title: "Templates that survive the parser",
    body: "Three designs, all single-column with standard fonts and semantic structure. Switch between them without losing a word.",
  },
  {
    icon: FileDown,
    title: "Exports that stay machine-readable",
    body: "PDF with real selectable text, Word for portals that demand it, and plain text for the strictest pipelines.",
  },
  {
    icon: WifiOff,
    title: "Private by architecture",
    body: "No account, no backend database. Your resume lives in your browser and autosaves as you type. AI is the only thing that needs a connection.",
  },
];

function PreviewCard() {
  return (
    <div className="resume-font-serif rotate-1 rounded-md bg-white p-7 text-neutral-900 shadow-float ring-1 ring-black/5 transition-transform duration-300 hover:rotate-0">
      <p className="text-lg font-bold">Maya Krishnan</p>
      <p className="text-[11px] italic text-neutral-600">Senior Product Engineer</p>
      <p className="mt-1 text-[9px] text-neutral-500">
        maya.krishnan@email.com • San Francisco, CA • mayak.dev
      </p>
      <p className="mt-3 border-b border-neutral-300 pb-0.5 text-[9px] font-bold uppercase tracking-[0.14em]">
        Experience
      </p>
      <p className="mt-1.5 text-[10px] font-bold">
        Senior Software Engineer <span className="font-normal">— Northwind Labs</span>
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-3.5 text-[9px] leading-relaxed text-neutral-700">
        <li>Led migration to modular architecture, cutting deploy times from 40 to 6 minutes</li>
        <li>Shipped real-time collaboration adopted by 60% of teams within 2 months</li>
        <li className="rounded bg-emerald-50 px-1 text-emerald-900 ring-1 ring-emerald-200">
          Mentored 4 engineers through promotion cycles ← rewritten by AI
        </li>
      </ul>
      <p className="mt-3 border-b border-neutral-300 pb-0.5 text-[9px] font-bold uppercase tracking-[0.14em]">
        Skills
      </p>
      <p className="mt-1 text-[9px] text-neutral-700">
        <span className="font-bold">Languages:</span> TypeScript, Python, SQL
      </p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <span className="flex items-baseline gap-1.5">
          <span className="font-display text-lg font-bold tracking-tight">ResumeForge</span>
          <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] font-semibold text-primary">
            AI
          </span>
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm">
            <Link href="/builder">Open builder</Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero — asymmetric: copy left, live-looking preview right */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:pt-24">
          <div className="animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              No sign-up · Free · Runs in your browser
            </p>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              The resume the robot reads before the human does.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Most resumes are filtered out by applicant tracking software before anyone sees
              them. ResumeForge pairs an AI writing assistant with a real ATS compatibility
              engine — so what you send is strong for the parser <em>and</em> the person.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/builder">
                  Build your resume
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <span className="text-xs text-muted-foreground">
                Under 5 minutes with AI assistance
              </span>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute -inset-8 -z-10 rounded-full bg-primary/5 blur-3xl" />
            <PreviewCard />
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-card/50">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="max-w-md font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Built around how resumes actually get screened.
            </h2>
            <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title}>
                  <f.icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
                  <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-8 py-10 text-primary-foreground sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                Your next application deserves better than a template.
              </h2>
              <p className="mt-1 text-sm opacity-80">
                Everything stays on your machine. Start typing, watch it take shape.
              </p>
            </div>
            <Button asChild size="lg" variant="secondary" className="shrink-0">
              <Link href="/builder">
                Open the builder
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-muted-foreground">
          <span>ResumeForge AI</span>
          <span>Your data never leaves your browser — except the text you send to the AI.</span>
        </div>
      </footer>
    </div>
  );
}
