"use client";

import { FileText, Sparkles } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { useResumeStore } from "@/store/resume-store";
import { useAutosave } from "@/lib/use-autosave";
import { sampleResume } from "@/types/resume";
import { resumePlainText } from "@/lib/ats/score";
import { TopBar } from "./topbar";
import { SplitPane } from "./split-pane";
import { EditorPanel } from "./editor/editor-panel";
import { LivePreview } from "./live-preview";
import { TemplateSwitcher } from "./template-switcher";
import { JobMatcherDialog } from "./job-matcher";

function FirstRunBanner() {
  const resume = useResumeStore((s) => s.resume);
  const setResume = useResumeStore((s) => s.setResume);
  const isEmpty = resumePlainText(resume).trim().length === 0;

  if (!isEmpty) return null;

  return (
    <div className="mx-4 mt-4 flex flex-col items-start gap-3 rounded-xl border border-primary/20 bg-accent/50 px-5 py-4 sm:mx-6 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="font-display text-sm font-semibold">Starting from a blank page?</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          Fill in Contact first, then add a role under Experience — the{" "}
          <Sparkles className="inline h-3 w-3 text-primary" /> button turns plain descriptions
          into polished bullets. Or load an example to see how a finished resume reads.
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="shrink-0"
        onClick={() => {
          setResume(sampleResume());
          useResumeStore.temporal.getState().clear();
        }}
      >
        <FileText className="h-3.5 w-3.5" />
        Load example
      </Button>
    </div>
  );
}

export function BuilderShell() {
  useAutosave();
  const hydrated = useResumeStore((s) => s.hydrated);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-dvh flex-col">
        <TopBar />
        {!hydrated ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <SplitPane
            left={
              <div className="flex h-full flex-col">
                <FirstRunBanner />
                <div className="min-h-0 flex-1">
                  <EditorPanel />
                </div>
              </div>
            }
            right={
              <div className="flex h-full flex-col">
                <div className="flex h-11 shrink-0 items-center justify-between border-b bg-card/60 px-4">
                  <span className="text-xs font-medium text-muted-foreground">Live preview</span>
                  <TemplateSwitcher />
                </div>
                <div className="min-h-0 flex-1">
                  <LivePreview />
                </div>
              </div>
            }
          />
        )}
        <JobMatcherDialog />
      </div>
    </TooltipProvider>
  );
}
