"use client";

import { useState } from "react";

export function CopyPrompt({
  text,
  title = "Prompt",
  buttonLabel = "Copy prompt",
}: {
  text: string;
  title?: string;
  buttonLabel?: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E7EB]">
      <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#F9FAFB] py-2 pl-4 pr-2">
        <span className="text-sm text-[#374151]">{title}</span>
        <button
          type="button"
          onClick={copy}
          className="h-8 rounded-md bg-[#0100FF] px-3 text-sm font-medium text-white hover:bg-[#0000CC]"
        >
          <span aria-live="polite">
            {status === "copied" ? "Copied" : status === "failed" ? "Select the text to copy" : buttonLabel}
          </span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={title} className="max-h-[520px] overflow-auto whitespace-pre-wrap p-4 font-mono text-[13px] leading-6 text-[#374151]">
        {text}
      </pre>
    </div>
  );
}
