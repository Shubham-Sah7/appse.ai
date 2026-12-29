import type { Metadata } from "next";
import { DocsShell } from "@/components/DocsShell";
import { DOCS_LIST, readDocMarkdown } from "@/lib/docs";

export const metadata: Metadata = {
  title: "Docs · Final Submission · appse ai",
  description:
    "Live assignment documentation for Appse AI Workflow Tags: Final Submission, Project Overview, Design Decisions, and 3-Minute Walkthrough.",
};

export default async function DocsIndexPage() {
  const defaultDoc = DOCS_LIST[0];
  const markdown = await readDocMarkdown(defaultDoc.slug);
  return <DocsShell doc={defaultDoc} markdown={markdown} />;
}
