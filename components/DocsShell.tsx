import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { MarkdownDoc } from "@/components/MarkdownDoc";
import {
  DOCS_LIST,
  type DocMeta,
  extractH2Headings,
} from "@/lib/docs";

export function DocsShell({
  doc,
  markdown,
}: {
  doc: DocMeta;
  markdown: string;
}) {
  const headings = extractH2Headings(markdown);

  return (
    <div className="min-h-[calc(100dvh-var(--switcher-h))] bg-white">
      {/* Sub-navigation bar for all live markdown docs */}
      <div className="border-b border-[#E4E8F0] bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-7">
          <nav
            aria-label="Project documentation sublinks"
            className="flex flex-wrap items-center gap-1.5"
          >
            {DOCS_LIST.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/docs/${item.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[12.5px] font-medium transition-colors ${
                    active
                      ? "border-[#4C5AFF] bg-white text-[#4C5AFF]"
                      : "border-[#DCE2EC] bg-white text-[#334155] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE2EC] bg-white px-3 text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Prototype</span>
          </Link>
        </div>
      </div>

      {/* Main Content + Right TOC */}
      <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-7 lg:grid lg:grid-cols-[minmax(0,780px)_220px] lg:justify-between lg:gap-12">
        <article className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E8F0] pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DCE2EC] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[12px] font-medium text-[#334155]">
              {doc.fileName}
            </span>
            <span className="text-[12.5px] text-[#64748B]">
              {doc.description}
            </span>
          </div>

          <MarkdownDoc content={markdown} />
        </article>

        {headings.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-lg border border-[#E4E8F0] bg-[#F8FAFC] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                On this page
              </p>
              <ul className="mt-3 space-y-2 text-[12.5px] leading-5">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="block text-[#475569] hover:text-[#4C5AFF]"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
