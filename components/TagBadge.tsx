"use client";

import React from "react";
import { Building2, GitBranch, X } from "lucide-react";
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
  const CategoryIcon = tag.category === "Department" ? Building2 : GitBranch;

  const sizeClasses =
    size === "xs"
      ? "h-[22px] px-1.5 text-[11.5px] gap-1"
      : "h-[25px] px-2 text-[12px] gap-1.5";

  return (
    <span
      onClick={onClick}
      title={`${tag.category}: ${tag.name}${tag.description ? ` — ${tag.description}` : ""}`}
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.text,
      }}
      className={`inline-flex items-center rounded-[5px] border font-medium leading-none max-w-[180px] select-none transition-opacity ${sizeClasses} ${
        onClick ? "cursor-pointer hover:opacity-85" : ""
      }`}
    >
      <CategoryIcon
        style={{ color: palette.dot }}
        className="w-2.5 h-2.5 shrink-0"
        aria-hidden="true"
      />
      {showCategoryPrefix && (
        <span className="opacity-65 font-normal shrink-0">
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
          className="ml-0.5 rounded-[3px] p-0.5 opacity-65 hover:opacity-100 hover:bg-black/5 transition-opacity cursor-pointer"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </span>
  );
}
