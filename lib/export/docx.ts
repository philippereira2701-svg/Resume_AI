import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { Resume, SECTION_LABELS, SectionKey } from "@/types/resume";
import { getTemplate } from "@/lib/templates";

/**
 * DOCX export using semantic headings and plain paragraphs — no tables, no
 * text boxes — so Word-based ATS parsing reads it top to bottom cleanly.
 */
export async function resumeToDocxBlob(resume: Resume): Promise<Blob> {
  const template = getTemplate(resume.template);
  const font = template.font === "serif" ? "Georgia" : "Arial";
  const accent = template.accent.replace("#", "");

  const children: Paragraph[] = [];
  const c = resume.contact;

  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [
        new TextRun({ text: c.fullName || "Your Name", bold: true, size: 44, font, color: accent }),
      ],
      spacing: { after: 40 },
    })
  );
  if (c.headline) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: c.headline, italics: template.font === "serif", size: 22, font })],
        spacing: { after: 60 },
      })
    );
  }
  const contactLine = [c.email, c.phone, c.location, c.linkedin, c.website].filter(Boolean).join("  •  ");
  if (contactLine) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: contactLine, size: 18, font, color: "555555" })],
        spacing: { after: 200 },
      })
    );
  }

  function sectionHeading(label: string) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [
          new TextRun({ text: label.toUpperCase(), bold: true, size: 21, font, color: accent }),
        ],
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "999999" },
        },
        spacing: { before: 200, after: 100 },
      })
    );
  }

  function bullet(text: string) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text, size: 21, font })],
        bullet: { level: 0 },
        spacing: { after: 40 },
      })
    );
  }

  const sections: Record<SectionKey, () => void> = {
    summary: () => {
      if (!resume.summary.trim()) return;
      sectionHeading(SECTION_LABELS.summary);
      children.push(
        new Paragraph({
          children: [new TextRun({ text: resume.summary.trim(), size: 21, font })],
          spacing: { after: 80 },
        })
      );
    },
    experience: () => {
      const items = resume.experience.filter((e) => e.company || e.role);
      if (items.length === 0) return;
      sectionHeading(SECTION_LABELS.experience);
      for (const e of items) {
        const dates = [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" – ");
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: e.role || "Role", bold: true, size: 22, font }),
              ...(e.company ? [new TextRun({ text: ` — ${e.company}`, size: 22, font })] : []),
              ...(dates ? [new TextRun({ text: `   ${dates}`, size: 19, font, color: "555555" })] : []),
            ],
            spacing: { before: 100, after: 20 },
          })
        );
        if (e.location) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: e.location, italics: true, size: 19, font, color: "555555" })],
              spacing: { after: 40 },
            })
          );
        }
        for (const b of e.bullets) {
          if (b.text.trim()) bullet(b.text.trim());
        }
      }
    },
    education: () => {
      const items = resume.education.filter((e) => e.school);
      if (items.length === 0) return;
      sectionHeading(SECTION_LABELS.education);
      for (const e of items) {
        const dates = [e.startDate, e.endDate].filter(Boolean).join(" – ");
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: e.school, bold: true, size: 22, font }),
              ...(dates ? [new TextRun({ text: `   ${dates}`, size: 19, font, color: "555555" })] : []),
            ],
            spacing: { before: 80, after: 20 },
          })
        );
        const detail = [
          [e.degree, e.field].filter(Boolean).join(", "),
          e.gpa ? `GPA ${e.gpa}` : "",
          e.notes,
        ]
          .filter(Boolean)
          .join(" — ");
        if (detail) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: detail, size: 21, font })],
              spacing: { after: 40 },
            })
          );
        }
      }
    },
    skills: () => {
      const items = resume.skills.filter((g) => g.skills.trim());
      if (items.length === 0) return;
      sectionHeading(SECTION_LABELS.skills);
      for (const g of items) {
        children.push(
          new Paragraph({
            children: [
              ...(g.category ? [new TextRun({ text: `${g.category}: `, bold: true, size: 21, font })] : []),
              new TextRun({ text: g.skills, size: 21, font }),
            ],
            spacing: { after: 40 },
          })
        );
      }
    },
    projects: () => {
      const items = resume.projects.filter((p) => p.name || p.description);
      if (items.length === 0) return;
      sectionHeading(SECTION_LABELS.projects);
      for (const p of items) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: p.name || "Project", bold: true, size: 22, font }),
              ...(p.link ? [new TextRun({ text: ` — ${p.link}`, size: 19, font, color: "555555" })] : []),
            ],
            spacing: { before: 80, after: 20 },
          })
        );
        if (p.description) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: p.description, size: 21, font })],
              spacing: { after: 40 },
            })
          );
        }
        for (const b of p.bullets) {
          if (b.text.trim()) bullet(b.text.trim());
        }
      }
    },
    certifications: () => {
      const items = resume.certifications.filter((cert) => cert.name);
      if (items.length === 0) return;
      sectionHeading(SECTION_LABELS.certifications);
      for (const cert of items) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: cert.name, bold: true, size: 21, font }),
              new TextRun({
                text: [cert.issuer, cert.date].filter(Boolean).length
                  ? ` — ${[cert.issuer, cert.date].filter(Boolean).join(", ")}`
                  : "",
                size: 21,
                font,
              }),
            ],
            spacing: { after: 40 },
          })
        );
      }
    },
  };

  for (const key of resume.sectionOrder) sections[key]();

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, right: 800, bottom: 720, left: 800 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
