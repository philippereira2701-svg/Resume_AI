"use client";

import { useEffect, useRef, useState } from "react";
import { useResumeStore } from "@/store/resume-store";
import { ResumeDocument } from "./resume-document";

/** US Letter at 96 dpi. */
const PAGE_W = 816;
const PAGE_H = 1056;

/**
 * Renders the resume on a Letter-sized "sheet" scaled to fit its container.
 * The document itself is memoized per section, so typing in one section
 * only re-renders that section's block.
 */
export function LivePreview() {
  const resume = useResumeStore((s) => s.resume);
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [sheetHeight, setSheetHeight] = useState(PAGE_H);

  useEffect(() => {
    const container = containerRef.current;
    const sheet = sheetRef.current;
    if (!container || !sheet) return;

    const containerObserver = new ResizeObserver((entries) => {
      const width = entries[0].contentRect.width;
      setScale(Math.min((width - 32) / PAGE_W, 1));
    });
    const sheetObserver = new ResizeObserver((entries) => {
      setSheetHeight(Math.max(entries[0].contentRect.height, PAGE_H));
    });
    containerObserver.observe(container);
    sheetObserver.observe(sheet);
    return () => {
      containerObserver.disconnect();
      sheetObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="scrollbar-thin h-full overflow-y-auto bg-muted/60 px-4 py-6 dark:bg-background"
    >
      <div className="mx-auto" style={{ width: PAGE_W * scale, height: sheetHeight * scale }}>
        <div
          ref={sheetRef}
          className="origin-top-left shadow-paper ring-1 ring-black/5"
          style={{
            width: PAGE_W,
            minHeight: PAGE_H,
            transform: `scale(${scale})`,
          }}
        >
          <ResumeDocument resume={resume} />
        </div>
      </div>
      <p className="mt-3 pb-2 text-center text-[11px] text-muted-foreground">
        US Letter · content beyond one page flows to page 2 on export
      </p>
    </div>
  );
}
