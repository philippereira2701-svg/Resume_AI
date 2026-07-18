"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2, Plus, Target, WifiOff } from "lucide-react";
import { useResumeStore } from "@/store/resume-store";
import { useUIStore } from "@/store/ui-store";
import { extractKeywordsLocal, matchKeywords, matchScore } from "@/lib/ats/keywords";
import { extractKeywordsAI } from "@/lib/ai/client";
import { uid } from "@/types/resume";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Keyword = { keyword: string; weight: number };

export function JobMatcherDialog() {
  const open = useUIStore((s) => s.jobMatcherOpen);
  const setOpen = useUIStore((s) => s.setJobMatcherOpen);
  const resume = useResumeStore((s) => s.resume);
  const { addSkillGroup, updateSkillGroup } = useResumeStore();

  const [jd, setJd] = useState("");
  const [keywords, setKeywords] = useState<Keyword[] | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  // Matches recompute live as the resume changes, so adding a keyword flips it to "covered" instantly.
  const matches = useMemo(
    () => (keywords ? matchKeywords(resume, keywords) : null),
    [keywords, resume]
  );
  const score = matches ? matchScore(matches) : 0;

  async function analyze() {
    if (!jd.trim()) return;
    setAnalyzing(true);
    setUsedFallback(false);
    try {
      const aiKeywords = await extractKeywordsAI(jd.trim());
      setKeywords(aiKeywords.length > 0 ? aiKeywords : extractKeywordsLocal(jd));
    } catch {
      // Offline or no API key — the local extractor still gives a useful result.
      setKeywords(extractKeywordsLocal(jd));
      setUsedFallback(true);
    } finally {
      setAnalyzing(false);
    }
  }

  function addKeywordToResume(keyword: string) {
    const target = resume.skills.find((g) => g.category.toLowerCase() === "other");
    if (target) {
      updateSkillGroup(target.id, {
        skills: target.skills.trim() ? `${target.skills.replace(/,\s*$/, "")}, ${keyword}` : keyword,
      });
    } else {
      addSkillGroup({ id: uid(), category: "Other", skills: keyword });
    }
  }

  const missing = matches?.filter((m) => !m.inResume) ?? [];
  const present = matches?.filter((m) => m.inResume) ?? [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            Match against a job description
          </DialogTitle>
          <DialogDescription>
            Paste the posting you're targeting. We'll extract the keywords its ATS will screen
            for and show you exactly what your resume is missing.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the full job description here…"
            className="scrollbar-thin min-h-[120px] max-h-[200px]"
          />
          <div className="flex items-center justify-between">
            {usedFallback ? (
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <WifiOff className="h-3 w-3" />
                AI unavailable — analyzed locally instead
              </span>
            ) : (
              <span />
            )}
            <Button onClick={analyze} disabled={!jd.trim() || analyzing} size="sm">
              {analyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Target className="h-3.5 w-3.5" />}
              {keywords ? "Re-analyze" : "Analyze match"}
            </Button>
          </div>

          {matches && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border bg-secondary/40 px-4 py-3">
                <span
                  className="text-2xl font-bold tabular-nums"
                  style={{
                    color:
                      score >= 75
                        ? "hsl(var(--success))"
                        : score >= 45
                          ? "hsl(var(--warning))"
                          : "hsl(var(--destructive))",
                  }}
                >
                  {score}%
                </span>
                <div className="text-xs leading-relaxed text-muted-foreground">
                  keyword match, weighted by how much the posting emphasizes each term.
                  <br />
                  {present.length} of {matches.length} keywords covered.
                </div>
              </div>

              {missing.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Missing from your resume
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {missing.map((m) => (
                      <button
                        key={m.keyword}
                        onClick={() => addKeywordToResume(m.keyword)}
                        className="group inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 py-0.5 pl-2.5 pr-1.5 text-xs transition-colors hover:border-primary/50 hover:bg-accent"
                        title="Add to your skills section"
                      >
                        {m.keyword}
                        <Plus className="h-3 w-3 text-muted-foreground transition-colors group-hover:text-primary" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                    Click a keyword to add it to your Skills. Only add skills you genuinely have —
                    keyword stuffing gets past the parser but not the interview.
                  </p>
                </div>
              )}

              {present.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Already covered
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {present.map((m) => (
                      <Badge key={m.keyword} variant="success" className="gap-1 font-normal">
                        <Check className="h-3 w-3" />
                        {m.keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
