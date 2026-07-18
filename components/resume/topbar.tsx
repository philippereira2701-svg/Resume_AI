"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CloudUpload, PenLine, Redo2, Target, Undo2 } from "lucide-react";
import { useStoreWithEqualityFn } from "zustand/traditional";
import { useResumeStore } from "@/store/resume-store";
import { useUIStore } from "@/store/ui-store";
import { TONES, TONE_LABELS, Tone } from "@/lib/ai/prompts";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggle } from "@/components/theme-toggle";
import { AtsScoreWidget } from "./ats-score";
import { ExportMenu } from "./export-menu";

function SaveIndicator() {
  const status = useUIStore((s) => s.saveStatus);
  return (
    <AnimatePresence mode="wait">
      {status !== "idle" && (
        <motion.span
          key={status}
          initial={{ opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-1 text-[11px] text-muted-foreground"
        >
          {status === "saving" ? (
            <>
              <CloudUpload className="h-3 w-3 animate-pulse" />
              Saving…
            </>
          ) : (
            <>
              <Check className="h-3 w-3 text-success" />
              Saved
            </>
          )}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function UndoRedo() {
  const temporal = useResumeStore.temporal;
  const { pastStates, futureStates } = useStoreWithEqualityFn(
    temporal,
    (s) => ({ pastStates: s.pastStates.length, futureStates: s.futureStates.length }),
    (a, b) => a.pastStates === b.pastStates && a.futureStates === b.futureStates
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key.toLowerCase() !== "z") return;
      e.preventDefault();
      if (e.shiftKey) temporal.getState().redo();
      else temporal.getState().undo();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [temporal]);

  return (
    <div className="flex items-center">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="iconSm"
            disabled={pastStates === 0}
            onClick={() => temporal.getState().undo()}
            aria-label="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="iconSm"
            disabled={futureStates === 0}
            onClick={() => temporal.getState().redo()}
            aria-label="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Redo (Ctrl+Shift+Z)</TooltipContent>
      </Tooltip>
    </div>
  );
}

function ToneSelect() {
  const tone = useUIStore((s) => s.tone);
  const setTone = useUIStore((s) => s.setTone);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>
          <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
            <SelectTrigger className="h-8 w-[128px] border-none bg-transparent text-xs shadow-none hover:bg-secondary/70">
              <PenLine className="mr-1 h-3 w-3 shrink-0 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TONES.map((t) => (
                <SelectItem key={t} value={t} className="text-xs">
                  {TONE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </TooltipTrigger>
      <TooltipContent>Writing tone for all AI suggestions</TooltipContent>
    </Tooltip>
  );
}

export function TopBar() {
  const setJobMatcherOpen = useUIStore((s) => s.setJobMatcherOpen);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card/80 px-4 backdrop-blur-sm">
      <Link href="/" className="flex items-baseline gap-1.5">
        <span className="font-display text-lg font-bold tracking-tight">ResumeForge</span>
        <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] font-semibold text-primary">
          AI
        </span>
      </Link>
      <div className="w-16">
        <SaveIndicator />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <UndoRedo />
        <div className="mx-1 h-5 w-px bg-border" />
        <ToneSelect />
        <Button variant="outline" size="sm" onClick={() => setJobMatcherOpen(true)}>
          <Target className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Job match</span>
        </Button>
        <AtsScoreWidget />
        <div className="mx-1 h-5 w-px bg-border" />
        <ThemeToggle />
        <ExportMenu />
      </div>
    </header>
  );
}
