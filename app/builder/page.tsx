import type { Metadata } from "next";
import { BuilderShell } from "@/components/resume/builder-shell";

export const metadata: Metadata = {
  title: "Builder — ResumeForge AI",
};

export default function BuilderPage() {
  return <BuilderShell />;
}
