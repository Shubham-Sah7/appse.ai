import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocsShell } from "@/components/DocsShell";
import { DOCS_LIST, getDocMeta, readDocMarkdown } from "@/lib/docs";

export function generateStaticParams() {
  return DOCS_LIST.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocMeta(slug);
  if (!doc) return { title: "Docs · appse ai" };
  return {
    title: `${doc.title} · Docs · appse ai`,
    description: doc.description,
  };
}

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getDocMeta(slug);
  if (!doc) notFound();

  const markdown = await readDocMarkdown(doc.slug);
  return <DocsShell doc={doc} markdown={markdown} />;
}
