import * as React from "react";
import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { Resume, SECTION_LABELS, SectionKey, TemplateId } from "@/types/resume";

/**
 * PDF export via @react-pdf/renderer — produces real, selectable text
 * (never a rasterized image), single column, standard PDF base fonts.
 * Mirrors the three on-screen templates.
 */

interface PdfTheme {
  font: string;
  fontBold: string;
  fontItalic: string;
  accent: string;
  nameSize: number;
  bodySize: number;
  sectionRule: boolean;
  pagePadding: number;
  sectionGap: number;
}

const THEMES: Record<TemplateId, PdfTheme> = {
  meridian: {
    font: "Times-Roman",
    fontBold: "Times-Bold",
    fontItalic: "Times-Italic",
    accent: "#1a1a1a",
    nameSize: 22,
    bodySize: 10,
    sectionRule: true,
    pagePadding: 46,
    sectionGap: 13,
  },
  atlas: {
    font: "Helvetica",
    fontBold: "Helvetica-Bold",
    fontItalic: "Helvetica-Oblique",
    accent: "#1f5c50",
    nameSize: 21,
    bodySize: 9.5,
    sectionRule: false,
    pagePadding: 44,
    sectionGap: 12,
  },
  slate: {
    font: "Helvetica",
    fontBold: "Helvetica-Bold",
    fontItalic: "Helvetica-Oblique",
    accent: "#333d47",
    nameSize: 18,
    bodySize: 9,
    sectionRule: true,
    pagePadding: 38,
    sectionGap: 10,
  },
};

function makeStyles(t: PdfTheme) {
  return StyleSheet.create({
    page: {
      fontFamily: t.font,
      fontSize: t.bodySize,
      color: "#1a1a1a",
      paddingVertical: t.pagePadding,
      paddingHorizontal: t.pagePadding + 8,
      lineHeight: 1.4,
    },
    name: {
      fontFamily: t.fontBold,
      fontSize: t.nameSize,
      color: t.accent,
    },
    headline: {
      fontFamily: t.fontItalic,
      fontSize: t.bodySize + 1.5,
      color: "#444444",
      marginTop: 2,
    },
    contact: {
      fontSize: t.bodySize - 0.5,
      color: "#555555",
      marginTop: 5,
    },
    section: {
      marginTop: t.sectionGap,
    },
    sectionTitle: {
      fontFamily: t.fontBold,
      fontSize: t.bodySize + 1,
      color: t.accent,
      textTransform: "uppercase" as const,
      letterSpacing: 1.2,
      marginBottom: 5,
      ...(t.sectionRule
        ? { borderBottomWidth: 0.75, borderBottomColor: "#999999", paddingBottom: 2 }
        : {}),
    },
    itemRow: {
      flexDirection: "row" as const,
      justifyContent: "space-between" as const,
      alignItems: "flex-end" as const,
      marginTop: 6,
    },
    itemTitle: {
      fontFamily: t.fontBold,
      fontSize: t.bodySize + 0.5,
    },
    itemTitleLight: {
      fontFamily: t.font,
      fontSize: t.bodySize + 0.5,
    },
    meta: {
      fontSize: t.bodySize - 0.5,
      color: "#555555",
    },
    body: {
      fontSize: t.bodySize,
      color: "#222222",
    },
    bulletRow: {
      flexDirection: "row" as const,
      marginTop: 2,
      paddingLeft: 4,
    },
    bulletDot: {
      width: 10,
      fontSize: t.bodySize,
    },
    bulletText: {
      flex: 1,
      fontSize: t.bodySize,
      color: "#222222",
    },
    bold: {
      fontFamily: t.fontBold,
    },
  });
}

type Styles = ReturnType<typeof makeStyles>;

function Bullets({ bullets, styles }: { bullets: { id: string; text: string }[]; styles: Styles }) {
  const visible = bullets.filter((b) => b.text.trim());
  if (visible.length === 0) return null;
  return (
    <View>
      {visible.map((b) => (
        <View key={b.id} style={styles.bulletRow} wrap={false}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{b.text}</Text>
        </View>
      ))}
    </View>
  );
}

function ResumePdf({ resume }: { resume: Resume }) {
  const theme = THEMES[resume.template];
  const styles = makeStyles(theme);
  const c = resume.contact;
  const contactLine = [c.email, c.phone, c.location, c.linkedin, c.website]
    .filter(Boolean)
    .join("   •   ");

  const sections: Record<SectionKey, React.ReactNode> = {
    summary: resume.summary.trim() ? (
      <View key="summary" style={styles.section}>
        <Text style={styles.sectionTitle}>{SECTION_LABELS.summary}</Text>
        <Text style={styles.body}>{resume.summary.trim()}</Text>
      </View>
    ) : null,

    experience:
      resume.experience.filter((e) => e.company || e.role).length > 0 ? (
        <View key="experience" style={styles.section}>
          <Text style={styles.sectionTitle}>{SECTION_LABELS.experience}</Text>
          {resume.experience
            .filter((e) => e.company || e.role)
            .map((e) => {
              const dates = [e.startDate, e.current ? "Present" : e.endDate]
                .filter(Boolean)
                .join(" – ");
              return (
                <View key={e.id}>
                  <View style={styles.itemRow} wrap={false}>
                    <Text style={styles.itemTitle}>
                      {e.role || "Role"}
                      {e.company ? <Text style={styles.itemTitleLight}> — {e.company}</Text> : null}
                    </Text>
                    {dates ? <Text style={styles.meta}>{dates}</Text> : null}
                  </View>
                  {e.location ? <Text style={styles.meta}>{e.location}</Text> : null}
                  <Bullets bullets={e.bullets} styles={styles} />
                </View>
              );
            })}
        </View>
      ) : null,

    education:
      resume.education.filter((e) => e.school).length > 0 ? (
        <View key="education" style={styles.section}>
          <Text style={styles.sectionTitle}>{SECTION_LABELS.education}</Text>
          {resume.education
            .filter((e) => e.school)
            .map((e) => {
              const dates = [e.startDate, e.endDate].filter(Boolean).join(" – ");
              const detail = [
                [e.degree, e.field].filter(Boolean).join(", "),
                e.gpa ? `GPA ${e.gpa}` : "",
              ]
                .filter(Boolean)
                .join(" — ");
              return (
                <View key={e.id} wrap={false}>
                  <View style={styles.itemRow}>
                    <Text style={styles.itemTitle}>{e.school}</Text>
                    {dates ? <Text style={styles.meta}>{dates}</Text> : null}
                  </View>
                  {detail ? <Text style={styles.body}>{detail}</Text> : null}
                  {e.notes ? <Text style={styles.meta}>{e.notes}</Text> : null}
                </View>
              );
            })}
        </View>
      ) : null,

    skills:
      resume.skills.filter((g) => g.skills.trim()).length > 0 ? (
        <View key="skills" style={styles.section}>
          <Text style={styles.sectionTitle}>{SECTION_LABELS.skills}</Text>
          {resume.skills
            .filter((g) => g.skills.trim())
            .map((g) => (
              <Text key={g.id} style={[styles.body, { marginTop: 1.5 }]}>
                {g.category ? <Text style={styles.bold}>{g.category}: </Text> : null}
                {g.skills}
              </Text>
            ))}
        </View>
      ) : null,

    projects:
      resume.projects.filter((p) => p.name || p.description).length > 0 ? (
        <View key="projects" style={styles.section}>
          <Text style={styles.sectionTitle}>{SECTION_LABELS.projects}</Text>
          {resume.projects
            .filter((p) => p.name || p.description)
            .map((p) => (
              <View key={p.id}>
                <View style={styles.itemRow} wrap={false}>
                  <Text style={styles.itemTitle}>
                    {p.name || "Project"}
                    {p.link ? <Text style={styles.meta}> — {p.link}</Text> : null}
                  </Text>
                </View>
                {p.description ? <Text style={styles.body}>{p.description}</Text> : null}
                <Bullets bullets={p.bullets} styles={styles} />
              </View>
            ))}
        </View>
      ) : null,

    certifications:
      resume.certifications.filter((cert) => cert.name).length > 0 ? (
        <View key="certifications" style={styles.section}>
          <Text style={styles.sectionTitle}>{SECTION_LABELS.certifications}</Text>
          {resume.certifications
            .filter((cert) => cert.name)
            .map((cert) => (
              <Text key={cert.id} style={[styles.body, { marginTop: 1.5 }]}>
                <Text style={styles.bold}>{cert.name}</Text>
                {[cert.issuer, cert.date].filter(Boolean).length
                  ? ` — ${[cert.issuer, cert.date].filter(Boolean).join(", ")}`
                  : ""}
              </Text>
            ))}
        </View>
      ) : null,
  };

  return (
    <Document
      title={`${c.fullName || "Resume"} — Resume`}
      author={c.fullName || undefined}
      creator="ResumeForge AI"
    >
      <Page size="LETTER" style={styles.page}>
        <View>
          <Text style={styles.name}>{c.fullName || "Your Name"}</Text>
          {c.headline ? <Text style={styles.headline}>{c.headline}</Text> : null}
          {contactLine ? <Text style={styles.contact}>{contactLine}</Text> : null}
        </View>
        {resume.sectionOrder.map((key) => sections[key])}
      </Page>
    </Document>
  );
}

export async function resumeToPdfBlob(resume: Resume): Promise<Blob> {
  return pdf(<ResumePdf resume={resume} />).toBlob();
}
