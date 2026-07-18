"use client";

import { motion } from "framer-motion";
import { useResumeStore } from "@/store/resume-store";
import { TEMPLATES } from "@/lib/templates";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function TemplateSwitcher() {
  const template = useResumeStore((s) => s.resume.template);
  const setTemplate = useResumeStore((s) => s.setTemplate);

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
      {TEMPLATES.map((t) => {
        const active = t.id === template;
        return (
          <Tooltip key={t.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setTemplate(t.id)}
                className={cn(
                  "relative rounded-md px-3 py-1 text-xs font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="template-pill"
                    className="absolute inset-0 rounded-md bg-card shadow-sm"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <span className="relative">{t.name}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent>{t.description}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
