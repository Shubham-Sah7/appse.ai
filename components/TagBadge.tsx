"use client";

import React from "react";
import { X } from "lucide-react";
import type { Tag } from "@/types/workflow";
import { getTagColorMeta } from "@/lib/tag-utils";

interface TagBadgeProps {
  tag: Tag;
  size?: "xs" | "sm";
  onRemove?: (e: React.MouseEvent) => void;
  onClick?: (e: React.MouseEvent) => void;
  readOnly?: boolean;
  showCategoryPrefix?: boolean;
}

export function TagBadge({
  tag,
  size = "xs",
  onRemove,
  onClick,
  readOnly = false,
  showCategoryPrefix = false,
}: TagBadgeProps) {
  const palette = getTagColorMeta(tag.color);

  const sizeClasses =
    size === "xs"
      ? "h-[22px] px-2 text-[11.5px] gap-1.5"
      : "h-[24px] px-2.5 text-[12px] gap-1.5";

  const shapeClass = tag.category === "Process" ? "rounded-full" : "rounded-md";

  return (
    <span
      onClick={onClick}
      title={`${tag.category}: ${tag.name}${tag.description ? ` — ${tag.description}` : ""}`}
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.text,
      }}
      className={`group/badge inline-flex items-center border font-medium leading-none max-w-[165px] select-none transition-colors ${shapeClass} ${sizeClasses} ${
        onClick ? "cursor-pointer hover:bg-[#F8FAFC]" : ""
      }`}
    >
      <span
        style={{ backgroundColor: palette.dot }}
        className="w-1.5 h-1.5 rounded-full shrink-0"
        aria-hidden="true"
      />
      {showCategoryPrefix && (
        <span className="text-[#64748B] font-normal shrink-0">
          {tag.category === "Department" ? "Dept:" : "Process:"}
        </span>
      )}
      <span className="truncate">{tag.name}</span>
      {onRemove && !readOnly && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(e);
          }}
          aria-label={`Remove ${tag.name} tag`}
          className="ml-0.5 rounded-full p-0.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </span>
  );
}
