"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  GitMerge,
  Lock,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { TagBadge } from "@/components/TagBadge";
import { TAG_COLOR_LIST, TAG_COLORS } from "@/data/seed";
import { findPotentialDuplicatePairs, findSimilarTag } from "@/lib/tag-utils";
import type {
  Tag,
  TagCategory,
  TagColorId,
  UserRole,
  Workflow,
} from "@/types/workflow";

interface TagManagerViewProps {
  tags: Tag[];
  workflows: Workflow[];
  usageCounts: Record<string, number>;
  userRole: UserRole;
  onCreateTag: () => void;
  onEditTag: (tag: Tag) => void;
  onQuickColorChange: (tagId: string, color: TagColorId) => void;
  onMergeTag: (tag: Tag) => void;
  onDeleteTag: (tag: Tag) => void;
  onFilterByTagInWorkflows: (tagId: string) => void;
  onRestrictedAttempt: (reason: string) => void;
}

export function TagManagerView({
  tags,
  usageCounts,
  userRole,
  onCreateTag,
  onEditTag,
  onQuickColorChange,
  onMergeTag,
  onDeleteTag,
  onFilterByTagInWorkflows,
  onRestrictedAttempt,
}: TagManagerViewProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | TagCategory>(
    "All"
  );
  const [colorPickerTagId, setColorPickerTagId] = useState<string | null>(null);
  const colorPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!colorPickerTagId) return;
    function handleOutside(e: MouseEvent) {
      if (
        colorPopoverRef.current &&
        !colorPopoverRef.current.contains(e.target as Node)
      ) {
        setColorPickerTagId(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setColorPickerTagId(null);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [colorPickerTagId]);

  const isViewer = userRole === "Viewer";
  const canDeleteOrMerge = userRole === "Admin";

  const filteredTags = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tags
      .filter((t) => {
        if (categoryFilter !== "All" && t.category !== categoryFilter) {
          return false;
        }
        if (
          q &&
          !t.name.toLowerCase().includes(q) &&
          !(t.description ?? "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.category === b.category) return a.name.localeCompare(b.name);
        return a.category === "Department" ? -1 : 1;
      });
  }, [tags, search, categoryFilter]);

  const deptCount = tags.filter((t) => t.category === "Department").length;
  const procCount = tags.filter((t) => t.category === "Process").length;
  const duplicatePairs = useMemo(() => findPotentialDuplicatePairs(tags), [tags]);

  return (
    <div className="space-y-4">
      {/* Duplicate Governance Alert Strip */}
      {duplicatePairs.length > 0 && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[12.5px] text-[#92400E] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>
              <strong>
                {duplicatePairs.length} potential duplicate tag
                {duplicatePairs.length > 1 ? "s" : ""} detected:
              </strong>{" "}
              &ldquo;{duplicatePairs[0].source.name}&rdquo; looks similar to
              &ldquo;{duplicatePairs[0].target.name}&rdquo;.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!canDeleteOrMerge) {
                onRestrictedAttempt(
                  "Merging duplicate tags requires Admin permissions."
                );
                return;
              }
              onMergeTag(duplicatePairs[0].source);
            }}
            className="h-7 px-2.5 rounded-md bg-white border border-[#FDE68A] hover:bg-[#FEF3C7] text-[#B45309] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <GitMerge className="w-3.5 h-3.5" />
            Review &amp; Merge
          </button>
        </div>
      )}

      {/* Permission Banner when Viewer */}
      {isViewer && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[12.5px] text-[#92400E] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#D97706] shrink-0" />
          <span>
            <strong>Read-only access (Viewer role):</strong> You can inspect
            tags and jump to tagged workflows. Switch to Admin in the sidebar
            account menu to create, edit, merge, or delete tags.
          </span>
        </div>
      )}

      {userRole === "Editor" && (
        <div className="px-3.5 py-2.5 rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] text-[12.5px] text-[#0369A1] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#0284C7] shrink-0" />
          <span>
            <strong>Editor role:</strong> You can create and rename tags.
            Merging or deleting workspace tags requires Admin permission.
          </span>
        </div>
      )}

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tags by name..."
              className="w-[230px] h-8 pl-8 pr-7 text-[12.5px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear tag search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center rounded-md border border-[#DCE2EC] bg-[#F8FAFC] p-0.5">
            {(
              [
                { id: "All", label: `All (${tags.length})` },
                { id: "Department", label: `Department (${deptCount})` },
                { id: "Process", label: `Process (${procCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategoryFilter(opt.id)}
                className={`h-7 px-2.5 rounded-[5px] text-[12px] font-medium transition-colors cursor-pointer ${
                  categoryFilter === opt.id
                    ? "bg-white text-[#0F172A] "
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isViewer) {
              onRestrictedAttempt(
                "Viewer role cannot create workspace tags. Switch to Editor or Admin."
              );
              return;
            }
            onCreateTag();
          }}
          className={`h-8 px-3.5 rounded-md text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors ${
            isViewer
              ? "bg-[#E2E8F0] text-[#64748B] cursor-not-allowed"
              : "bg-[#4C5AFF] hover:bg-[#124ACC] text-white  cursor-pointer"
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Create Tag
        </button>
      </div>

      {/* Empty State */}
      {filteredTags.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#DCE2EC] bg-[#F8FAFC]/50 py-12 px-4 text-center">
          <div className="w-10 h-10 rounded-full bg-white border border-[#E4E8F0] flex items-center justify-center mx-auto mb-3">
            <Tags className="w-5 h-5 text-[#64748B]" />
          </div>
          <p className="text-[14px] font-semibold text-[#0F172A]">
            {tags.length === 0
              ? "No tags created yet"
              : "No tags match your search"}
          </p>
          <p className="text-[12.5px] text-[#64748B] mt-1 max-w-sm mx-auto">
            {tags.length === 0
              ? "Create Department and Process tags to keep growing automation workflows organized."
              : "Try clearing your search or category filter, or create a new tag."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {search || categoryFilter !== "All" ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("All");
                }}
                className="h-8 px-3 rounded-md border border-[#DCE2EC] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Clear filters
              </button>
            ) : null}
            {!isViewer && (
              <button
                type="button"
                onClick={onCreateTag}
                className="h-8 px-3.5 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Tag
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Tag Manager Table */
        <div className="rounded-lg border border-[#E4E8F0] bg-white overflow-visible">
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#64748B]">
                  <th className="py-2.5 px-4">Tag</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Color</th>
                  <th className="py-2.5 px-3">Workflows</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredTags.map((tag, idx) => {
                  const count = usageCounts[tag.id] ?? 0;
                  const palette = TAG_COLORS[tag.color];
                  const isColorPickerOpen = colorPickerTagId === tag.id;
                  const flipColorPickerUp =
                    filteredTags.length > 3 && idx >= filteredTags.length - 2;
                  const similarTag = findSimilarTag(tag.name, tags, tag.id);

                  return (
                    <tr
                      key={tag.id}
                      className="hover:bg-[#F8FAFC]/70 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <TagBadge tag={tag} size="sm" />
                            {similarTag && canDeleteOrMerge && (
                              <button
                                type="button"
                                onClick={() => onMergeTag(tag)}
                                title={`Possible duplicate of "${similarTag.name}" — click to merge`}
                                className="text-[11.5px] font-medium text-[#B45309] hover:underline cursor-pointer"
                              >
                                Possible duplicate of {similarTag.name} · Merge
                              </button>
                            )}
                          </div>
                          {tag.description && (
                            <span className="text-[11.5px] text-[#64748B] truncate max-w-[300px]">
                              {tag.description}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-[12.5px] font-medium text-[#334155]">
                          {tag.category}
                        </span>
                      </td>

                      <td className="py-3 px-3 relative">
                        <button
                          type="button"
                          onClick={() => {
                            if (isViewer) {
                              onRestrictedAttempt(
                                "Viewer role cannot change tag colors."
                              );
                              return;
                            }
                            setColorPickerTagId((prev) =>
                              prev === tag.id ? null : tag.id
                            );
                          }}
                          className={`inline-flex items-center gap-2 h-7 px-2 rounded-md border border-[#E4E8F0] bg-white text-[12px] text-[#334155] ${
                            isViewer
                              ? "opacity-60 cursor-not-allowed"
                              : "hover:border-[#CBD5E1] cursor-pointer"
                          }`}
                        >
                          <span
                            style={{ backgroundColor: palette.swatch }}
                            className="w-3 h-3 rounded-full"
                          />
                          <span>{palette.label}</span>
                        </button>

                        {isColorPickerOpen && (
                          <div
                            ref={colorPopoverRef}
                            className={`absolute left-3 z-40 p-2 bg-white rounded-lg border border-[#DCE2EC] shadow-[0_6px_18px_rgba(15,23,42,0.1)] flex items-center gap-1.5 ${
                              flipColorPickerUp
                                ? "bottom-full mb-1"
                                : "top-full mt-1"
                            }`}
                          >
                            {TAG_COLOR_LIST.map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                title={c.label}
                                aria-label={`Set ${tag.name} color to ${c.label}`}
                                onClick={() => {
                                  onQuickColorChange(tag.id, c.id);
                                  setColorPickerTagId(null);
                                }}
                                style={{ backgroundColor: c.swatch }}
                                className="w-5 h-5 rounded-full flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                              >
                                {tag.color === c.id && (
                                  <Check className="w-3 h-3 text-white stroke-[2.5]" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => onFilterByTagInWorkflows(tag.id)}
                          title={`View ${count} workflow${
                            count === 1 ? "" : "s"
                          } tagged "${tag.name}"`}
                          className="text-[12.5px] font-medium text-[#4C5AFF] hover:underline tabular-nums cursor-pointer"
                        >
                          {count} workflow{count === 1 ? "" : "s"}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (isViewer) {
                                onRestrictedAttempt(
                                  "Viewer role cannot rename or edit tags."
                                );
                                return;
                              }
                              onEditTag(tag);
                            }}
                            title="Edit tag"
                            className={`h-7 px-2 rounded-md border border-[#E4E8F0] bg-white text-[12px] font-medium inline-flex items-center gap-1 ${
                              isViewer
                                ? "text-[#94A3B8] cursor-not-allowed"
                                : "text-[#334155] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] cursor-pointer"
                            }`}
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={tags.length < 2}
                            onClick={() => {
                              if (!canDeleteOrMerge) {
                                onRestrictedAttempt(
                                  "Merging duplicate tags requires Admin permissions."
                                );
                                return;
                              }
                              onMergeTag(tag);
                            }}
                            title="Merge into another tag"
                            className={`h-7 px-2 rounded-md border border-[#E4E8F0] bg-white text-[12px] font-medium inline-flex items-center gap-1 disabled:opacity-40 ${
                              !canDeleteOrMerge
                                ? "text-[#94A3B8] cursor-not-allowed"
                                : "text-[#334155] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] cursor-pointer"
                            }`}
                          >
                            <GitMerge className="w-3 h-3" />
                            <span>Merge</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (!canDeleteOrMerge) {
                                onRestrictedAttempt(
                                  "Deleting workspace tags requires Admin permissions."
                                );
                                return;
                              }
                              onDeleteTag(tag);
                            }}
                            title="Delete tag"
                            className={`h-7 px-2 rounded-md border border-[#E4E8F0] bg-white text-[12px] font-medium inline-flex items-center gap-1 ${
                              !canDeleteOrMerge
                                ? "text-[#94A3B8] cursor-not-allowed"
                                : "text-[#DC2626] hover:bg-[#FEF2F2] hover:border-[#FECACA] cursor-pointer"
                            }`}
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
