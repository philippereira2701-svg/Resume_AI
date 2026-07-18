"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus, RefreshCw, Sparkles, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAIStream } from "@/lib/ai/client";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

function StreamingText({ text, streaming }: { text: string; streaming: boolean }) {
  return (
    <p className="whitespace-pre-wrap text-sm leading-relaxed">
      {text}
      {streaming && (
        <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse rounded-full bg-primary align-middle" />
      )}
    </p>
  );
}

function AIErrorNote({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-md bg-destructive/8 p-3 text-xs text-destructive">
      <WifiOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

/* ------------------------------ Bullet rewrite ----------------------------- */

export function AIRewritePopover({
  bulletText,
  roleContext,
  onAccept,
  disabled,
}: {
  bulletText: string;
  roleContext?: string;
  onAccept: (text: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const tone = useUIStore((s) => s.tone);
  const { text, status, error, run, reset } = useAIStream();

  function start(fresh = false) {
    run("rewrite-bullet", { bullet: bulletText.trim(), role: roleContext, tone }, fresh);
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) start();
    else reset();
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="iconSm"
              disabled={disabled || !bulletText.trim()}
              aria-label="Rewrite with AI"
              className="text-primary/70 hover:text-primary"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Rewrite this bullet with AI</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="border-b px-4 py-2.5">
          <p className="text-xs font-medium text-muted-foreground">
            AI rewrite · <span className="capitalize">{tone}</span> tone
          </p>
        </div>
        <div className="min-h-[72px] px-4 py-3">
          {error ? (
            <AIErrorNote message={error} />
          ) : text ? (
            <StreamingText text={text} streaming={status === "streaming"} />
          ) : (
            <p className="animate-pulse text-sm text-muted-foreground">Thinking…</p>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t px-3 py-2">
          <Button variant="ghost" size="sm" onClick={() => start(true)} disabled={status === "streaming"}>
            <RefreshCw className={cn("h-3.5 w-3.5", status === "streaming" && "animate-spin")} />
            Regenerate
          </Button>
          <Button
            size="sm"
            disabled={status !== "done" || !text.trim()}
            onClick={() => {
              onAccept(text.trim());
              setOpen(false);
              reset();
            }}
          >
            <Check className="h-3.5 w-3.5" />
            Use this
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* --------------------------- Bullet idea generator -------------------------- */

export function AIBulletsDialog({
  roleContext,
  onAdd,
}: {
  roleContext?: string;
  onAdd: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [added, setAdded] = useState<Set<number>>(new Set());
  const tone = useUIStore((s) => s.tone);
  const { text, status, error, run, reset } = useAIStream();

  const options = text
    .split("\n")
    .map((l) => l.replace(/^[-•*\d.)\s]+/, "").trim())
    .filter((l) => l.length > 10);

  function generate(fresh = false) {
    if (!description.trim()) return;
    setAdded(new Set());
    run("generate-bullets", { description: description.trim(), role: roleContext, tone }, fresh);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          reset();
          setAdded(new Set());
        }
      }}
    >
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="text-primary">
        <Sparkles className="h-3.5 w-3.5" />
        Write bullets for me
      </Button>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Describe what you did</DialogTitle>
          <DialogDescription>
            Plain language is fine — "I ran the weekly deploys and fixed a lot of frontend bugs".
            You'll get ATS-ready bullets to pick from.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              roleContext
                ? `What did you do as ${roleContext}?`
                : "What did you do in this role?"
            }
            className="min-h-[88px]"
            autoFocus
          />
          <div className="flex justify-end">
            <Button
              onClick={() => generate(status === "done" || status === "error")}
              disabled={!description.trim() || status === "streaming"}
              size="sm"
            >
              {status === "streaming" ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {status === "done" ? "Regenerate" : "Generate options"}
            </Button>
          </div>

          {error && <AIErrorNote message={error} />}

          <AnimatePresence>
            {options.length > 0 && (
              <motion.ul
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-h-72 space-y-2 overflow-y-auto scrollbar-thin"
              >
                {options.map((option, i) => {
                  const isAdded = added.has(i);
                  return (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "group flex items-start gap-2 rounded-lg border p-3 text-sm leading-relaxed transition-colors",
                        isAdded ? "border-success/40 bg-success/5" : "hover:border-primary/40"
                      )}
                    >
                      <span className="flex-1">{option}</span>
                      <Button
                        variant={isAdded ? "ghost" : "secondary"}
                        size="sm"
                        className="shrink-0"
                        disabled={isAdded}
                        onClick={() => {
                          onAdd(option);
                          setAdded((prev) => new Set(prev).add(i));
                        }}
                      >
                        {isAdded ? <Check className="h-3.5 w-3.5 text-success" /> : <Plus className="h-3.5 w-3.5" />}
                        {isAdded ? "Added" : "Add"}
                      </Button>
                    </motion.li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
          {status === "streaming" && options.length === 0 && (
            <p className="animate-pulse text-sm text-muted-foreground">Writing options…</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------------------- Summary generator ---------------------------- */

export function AISummaryGenerator({
  digest,
  hasContent,
  onAccept,
}: {
  digest: string;
  hasContent: boolean;
  onAccept: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const tone = useUIStore((s) => s.tone);
  const { text, status, error, run, reset } = useAIStream();

  function start(fresh = false) {
    setOpen(true);
    run("summary", { digest, tone }, fresh);
  }

  return (
    <div>
      <Tooltip>
        <TooltipTrigger asChild>
          {/* span wrapper so the tooltip works on a disabled button */}
          <span className="inline-block">
            <Button
              variant="outline"
              size="sm"
              className="text-primary"
              onClick={() => start()}
              disabled={!hasContent || status === "streaming"}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Generate from my experience
            </Button>
          </span>
        </TooltipTrigger>
        {!hasContent && (
          <TooltipContent>Fill in some experience or skills first, then I can draft this for you.</TooltipContent>
        )}
      </Tooltip>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-lg border bg-accent/40 p-3">
              {error ? (
                <AIErrorNote message={error} />
              ) : (
                <StreamingText text={text || "Thinking…"} streaming={status === "streaming"} />
              )}
              <div className="mt-2 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setOpen(false);
                    reset();
                  }}
                >
                  <X className="h-3.5 w-3.5" />
                  Dismiss
                </Button>
                <Button variant="ghost" size="sm" onClick={() => start(true)} disabled={status === "streaming"}>
                  <RefreshCw className={cn("h-3.5 w-3.5", status === "streaming" && "animate-spin")} />
                  Regenerate
                </Button>
                <Button
                  size="sm"
                  disabled={status !== "done" || !text.trim()}
                  onClick={() => {
                    onAccept(text.trim());
                    setOpen(false);
                    reset();
                  }}
                >
                  <Check className="h-3.5 w-3.5" />
                  Use this
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
