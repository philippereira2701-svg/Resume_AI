"use client";

import { useState } from "react";
import { Download, FileText, FileType, Loader2 } from "lucide-react";
import { useResumeStore } from "@/store/resume-store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Format = "pdf" | "docx" | "txt";

function filename(name: string, ext: string): string {
  const base = name.trim() ? name.trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-") : "resume";
  return `${base}-Resume.${ext}`;
}

export function ExportMenu() {
  const [busy, setBusy] = useState<Format | null>(null);
  const [error, setError] = useState(false);

  async function handleExport(format: Format) {
    // Read fresh state at click time; avoids re-rendering the menu on every keystroke.
    const resume = useResumeStore.getState().resume;
    setBusy(format);
    setError(false);
    try {
      const { saveAs } = await import("file-saver");
      // Export libraries are heavy — loaded only when actually exporting.
      if (format === "pdf") {
        const { resumeToPdfBlob } = await import("@/lib/export/pdf");
        saveAs(await resumeToPdfBlob(resume), filename(resume.contact.fullName, "pdf"));
      } else if (format === "docx") {
        const { resumeToDocxBlob } = await import("@/lib/export/docx");
        saveAs(await resumeToDocxBlob(resume), filename(resume.contact.fullName, "docx"));
      } else {
        const { resumeToPlainText } = await import("@/lib/export/text");
        const blob = new Blob([resumeToPlainText(resume)], { type: "text/plain;charset=utf-8" });
        saveAs(blob, filename(resume.contact.fullName, "txt"));
      }
    } catch (err) {
      console.error("Export failed:", err);
      setError(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" disabled={busy !== null}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Download resume</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleExport("pdf")}>
          <FileText />
          <div>
            <p className="font-medium">PDF</p>
            <p className="text-xs text-muted-foreground">Selectable text, best for applications</p>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("docx")}>
          <FileType />
          <div>
            <p className="font-medium">Word (.docx)</p>
            <p className="text-xs text-muted-foreground">For portals that ask for Word files</p>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport("txt")}>
          <FileText />
          <div>
            <p className="font-medium">Plain text (.txt)</p>
            <p className="text-xs text-muted-foreground">Maximum-compatibility fallback</p>
          </div>
        </DropdownMenuItem>
        {error && (
          <>
            <DropdownMenuSeparator />
            <p className="px-2 py-1.5 text-xs text-destructive">Export failed — please try again.</p>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
