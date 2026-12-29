import fs from "node:fs/promises";
import path from "node:path";

export interface DocMeta {
  slug: string;
  title: string;
  fileName: string;
  description: string;
}

export const DOCS_LIST: DocMeta[] = [
  {
    slug: "final-submission",
    title: "Final Submission",
    fileName: "FINAL-SUBMISSION.md",
    description:
      "Complete assignment summary: problem framing, solution, key features, trade-offs, QA, and setup.",
  },
  {
    slug: "project",
    title: "Project & QA Report",
    fileName: "PROJECT.md",
    description:
      "Detailed screen specifications, UX refinements, technical architecture, QA test log, and demo script.",
  },
  {
    slug: "design-decisions",
    title: "Design Decisions",
    fileName: "DESIGN-DECISIONS.md",
    description:
      "Reasoning behind two tag categories, faceted filtering, non-destructive governance, and visual polish.",
  },
  {
    slug: "presentation-walkthrough",
    title: "3-Min Walkthrough",
    fileName: "PRESENTATION-WALKTHROUGH.md",
    description:
      "Timed 3-minute spoken walkthrough script covering problem, live demo beats, and trade-offs.",
  },
];

export function getDocMeta(slug: string): DocMeta | undefined {
  return DOCS_LIST.find((d) => d.slug === slug);
}

export async function readDocMarkdown(slug: string): Promise<string> {
  "use cache";
  const root = /*turbopackIgnore: true*/ process.cwd();
  switch (slug) {
    case "final-submission":
      return fs.readFile(path.join(root, "FINAL-SUBMISSION.md"), "utf8");
    case "project":
      return fs.readFile(path.join(root, "PROJECT.md"), "utf8");
    case "design-decisions":
      return fs.readFile(path.join(root, "DESIGN-DECISIONS.md"), "utf8");
    case "presentation-walkthrough":
      return fs.readFile(path.join(root, "PRESENTATION-WALKTHROUGH.md"), "utf8");
    default:
      return fs.readFile(path.join(root, "FINAL-SUBMISSION.md"), "utf8");
  }
}

export interface DocHeading {
  id: string;
  text: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function extractH2Headings(markdown: string): DocHeading[] {
  const headings: DocHeading[] = [];
  let inCodeFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const match = /^##\s+(.+)$/.exec(line.trim());
    if (match) {
      const text = match[1].replace(/[`*_]/g, "").trim();
      headings.push({ id: slugifyHeading(text), text });
    }
  }
  return headings;
}
