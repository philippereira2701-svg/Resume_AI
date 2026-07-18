"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ChevronDown, Info, OctagonAlert } from "lucide-react";
import { useResumeStore } from "@/store/resume-store";
import { computeAtsScore, IssueSeverity } from "@/lib/ats/score";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function scoreColor(score: number): string {
  if (score >= 80) return "hsl(var(--success))";
  if (score >= 55) return "hsl(var(--warning))";
  return "hsl(var(--destructive))";
}

const SEVERITY_ICON: Record<IssueSeverity, React.ReactNode> = {
  critical: <OctagonAlert className="h-3.5 w-3.5 text-destructive" />,
  warning: <AlertTriangle className="h-3.5 w-3.5 text-warning" />,
  info: <Info className="h-3.5 w-3.5 text-muted-foreground" />,
};

function ScoreRing({ score, size = 34 }: { score: number; size?: number }) {
  const stroke = 3.5;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const color = scoreColor(score);

  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="hsl(var(--border))"
        strokeWidth={stroke}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        animate={{ strokeDashoffset: circumference * (1 - score / 100) }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </svg>
  );
}

function IssueRow({
  severity,
  title,
  explanation,
  section,
}: {
  severity: IssueSeverity;
  title: string;
  explanation: string;
  section?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => setOpen((v) => !v)}
      className="w-full rounded-md px-2 py-2 text-left transition-colors hover:bg-secondary/60"
    >
      <span className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0">{SEVERITY_ICON[severity]}</span>
        <span className="flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium leading-snug">{title}</span>
            <ChevronDown
              className={cn(
                "h-3 w-3 shrink-0 text-muted-foreground transition-transform",
                open && "rotate-180"
              )}
            />
          </span>
          {section && <span className="text-[10px] text-muted-foreground">{section}</span>}
          {open && (
            <span className="mt-1 block text-[11px] leading-relaxed text-muted-foreground">
              {explanation}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export function AtsScoreWidget() {
  const resume = useResumeStore((s) => s.resume);
  const report = useMemo(() => computeAtsScore(resume), [resume]);

  const criticalCount = report.issues.filter((i) => i.severity === "critical").length;
  const warningCount = report.issues.filter((i) => i.severity === "warning").length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5 shadow-sm transition-colors hover:bg-secondary/50"
          aria-label={`ATS score ${report.total} out of 100`}
        >
          <div className="relative flex items-center justify-center">
            <ScoreRing score={report.total} />
            <span
              className="absolute rotate-0 text-[10px] font-bold tabular-nums"
              style={{ color: scoreColor(report.total) }}
            >
              {report.total}
            </span>
          </div>
          <div className="hidden text-left md:block">
            <p className="text-xs font-semibold leading-none">ATS Score</p>
            <p className="mt-1 text-[10px] leading-none text-muted-foreground">
              {criticalCount > 0
                ? `${criticalCount} critical issue${criticalCount > 1 ? "s" : ""}`
                : warningCount > 0
                  ? `${warningCount} thing${warningCount > 1 ? "s" : ""} to improve`
                  : "Looking strong"}
            </p>
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px] p-0">
        <div className="border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-semibold">ATS Compatibility</p>
            <span className="text-lg font-bold tabular-nums" style={{ color: scoreColor(report.total) }}>
              {report.total}
              <span className="text-xs font-normal text-muted-foreground">/100</span>
            </span>
          </div>
          <div className="mt-3 space-y-1.5">
            {report.categories.map((cat) => (
              <div key={cat.key} className="flex items-center gap-2">
                <span className="w-36 shrink-0 text-[11px] text-muted-foreground">{cat.label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: scoreColor((cat.score / cat.max) * 100) }}
                    animate={{ width: `${(cat.score / cat.max) * 100}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <span className="w-9 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">
                  {cat.score}/{cat.max}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="scrollbar-thin max-h-72 overflow-y-auto p-2">
          {report.issues.length === 0 ? (
            <div className="flex items-center gap-2 px-2 py-3 text-xs text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" />
              No issues found.
            </div>
          ) : (
            report.issues.map((issue) => (
              <IssueRow
                key={issue.id}
                severity={issue.severity}
                title={issue.title}
                explanation={issue.explanation}
                section={issue.section}
              />
            ))
          )}
        </div>
        <p className="border-t px-4 py-2 text-[10px] leading-relaxed text-muted-foreground">
          Click any item to see why it matters to ATS parsers.
        </p>
      </PopoverContent>
    </Popover>
  );
}
