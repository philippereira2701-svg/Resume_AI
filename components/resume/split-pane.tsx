"use client";

import { useCallback, useRef } from "react";
import { useUIStore } from "@/store/ui-store";

/**
 * Resizable two-panel layout with a draggable divider.
 * On screens below lg, panels stack vertically and the handle is hidden.
 */
export function SplitPane({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  const splitRatio = useUIStore((s) => s.splitRatio);
  const setSplitRatio = useUIStore((s) => s.setSplitRatio);
  const containerRef = useRef<HTMLDivElement>(null);

  const startDrag = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();

      function onMove(ev: PointerEvent) {
        setSplitRatio((ev.clientX - rect.left) / rect.width);
      }
      function onUp() {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    },
    [setSplitRatio]
  );

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <div
        style={{ ["--split" as string]: `${splitRatio * 100}%` }}
        className="min-h-0 flex-1 lg:w-[var(--split)] lg:flex-none"
      >
        {left}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        onPointerDown={startDrag}
        className="group relative hidden w-1.5 shrink-0 cursor-col-resize lg:block"
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border transition-all group-hover:w-[3px] group-hover:bg-primary/40 group-active:w-[3px] group-active:bg-primary" />
      </div>
      <div className="min-h-0 min-w-0 flex-1 border-t lg:border-t-0">{right}</div>
    </div>
  );
}
