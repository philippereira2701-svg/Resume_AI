import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/dm-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "ResumeForge AI — ATS-friendly resumes, actually well designed",
  description:
    "Build an ATS-optimized resume with an AI writing assistant, real compatibility scoring, and clean exports. No sign-up, everything stays in your browser.",
};

const themeInit = `(function(){try{var t=localStorage.getItem("resumeforge:theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
