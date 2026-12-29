"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  Check,
  GitBranch,
  Lock,
  Minus,
  Plus,
  Search,
  Tag as TagIcon,
  Trash2,
  X,
} from "lucide-react";
import { TAG_COLORS } from "@/data/seed";
import { sortTagsByCategoryAndName } from "@/lib/tag-utils";
import type { Tag, UserRole, Workflow } from "@/types/workflow";

interface BulkActionToolbarProps {
  selectedWorkflows: Workflow[];
  allTags: Tag[];
  userRole: UserRole;
  onBulkAddTags: (workflowIds: string[], tagIds: string[]) => void;
  onBulkRemoveTags: (workflowIds: string[], tagIds: string[]) => void;
  onClearSelection: () => void;
  onOpenTagManager: () => void;
}

export function BulkActionToolbar({
  selectedWorkflows,
  allTags,
  userRole,
  onBulkAddTags,
  onBulkRemoveTags,
  onClearSelection,
}: BulkActionToolbarProps) {
  const [mode, setMode] = useState<"add" | "remove" | null>(null);
  const [search, setSearch] = useState("");
  const [stagedTagIds, setStagedTagIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMode(null);
      }
    }
    if (mode) {
      document.addEventListener("mousedown", handleOutside);
      return () => document.removeEventListener("mousedown", handleOutside);
    }
  }, [mode]);

  const editableWorkflows = useMemo(() => {
    if (userRole === "Viewer") return [];
    if (userRole === "Editor") {
      return selectedWorkflows.filter((w) => !w.isProtected);
    }
    return selectedWorkflows;
  }, [selectedWorkflows, userRole]);

  const lockedCount = selectedWorkflows.length - editableWorkflows.length;

  // Map tagId -> how many editable selected workflows already have it
  const tagPresenceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const wf of editableWorkflows) {
      for (const tid of wf.tagIds) {
        counts[tid] = (counts[tid] ?? 0) + 1;
      }
    }
    return counts;
  }, [editableWorkflows]);

  const filteredTags = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base =
      mode === "remove"
        ? allTags.filter((t) => (tagPresenceCounts[t.id] ?? 0) > 0)
        : allTags;
    const searched = q
      ? base.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        )
      : base;
    return sortTagsByCategoryAndName(searched);
  }, [allTags, mode, search, tagPresenceCounts]);

  const openPanel = (nextMode: "add" | "remove") => {
    if (editableWorkflows.length === 0) return;
    setSearch("");
    setStagedTagIds([]);
    setMode((prev) => (prev === nextMode ? null : nextMode));
  };

  const toggleStaged = (tagId: string) => {
    setStagedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleConfirm = () => {
    if (stagedTagIds.length === 0 || editableWorkflows.length === 0) return;
    const targetIds = editableWorkflows.map((w) => w.id);
    if (mode === "add") {
      onBulkAddTags(targetIds, stagedTagIds);
    } else if (mode === "remove") {
      onBulkRemoveTags(targetIds, stagedTagIds);
    }
    setMode(null);
    setStagedTagIds([]);
  };

  if (selectedWorkflows.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE]"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[13px] font-semibold text-[#1E1B4B]">
          {selectedWorkflows.length === 1
            ? "1 workflow selected"
            : `${selectedWorkflows.length} workflows selected`}
        </span>

        {lockedCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-[11.5px] font-medium text-[#92400E]">
            <Lock className="w-3 h-3" />
            {userRole === "Viewer"
              ? "Read-only role: bulk edits disabled"
              : `${lockedCount} protected workflow${
                  lockedCount > 1 ? "s" : ""
                } will be skipped`}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Add Tags Trigger */}
        <div className="relative">
          <button
            type="button"
            disabled={editableWorkflows.length === 0}
            onClick={() => openPanel("add")}
            className="h-8 px-3 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] disabled:opacity-45 disabled:pointer-events-none text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Tags
          </button>
        </div>

        {/* Remove Tags Trigger */}
        <div className="relative">
          <button
            type="button"
            disabled={editableWorkflows.length === 0}
            onClick={() => openPanel("remove")}
            className="h-8 px-3 rounded-md border border-[#C7D2FE] bg-white hover:bg-[#F8FAFC] disabled:opacity-45 disabled:pointer-events-none text-[#1E293B] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#64748B]" />
            Remove Tags
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setMode(null);
            onClearSelection();
          }}
          className="h-8 px-2.5 rounded-md text-[12.5px] font-medium text-[#475569] hover:text-[#0F172A] hover:bg-white/70 inline-flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>

      {/* Bulk Add / Remove Selector Dropdown */}
      {mode && (
        <div className="absolute right-0 top-full mt-1.5 z-50 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold text-[#0F172A] flex items-center gap-1.5">
                <TagIcon className="w-3.5 h-3.5 text-[#4C5AFF]" />
                {mode === "add"
                  ? `Add tags to ${editableWorkflows.length} workflow${
                      editableWorkflows.length > 1 ? "s" : ""
                    }`
                  : `Remove tags from ${editableWorkflows.length} workflow${
                      editableWorkflows.length > 1 ? "s" : ""
                    }`}
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {mode === "add"
                  ? "Existing tags on selected workflows will be preserved."
                  : "Select assigned tags to unassign from this selection."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode(null)}
              aria-label="Close bulk tag panel"
              className="p-1 rounded text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-2 border-b border-[#F1F5F9]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tags..."
                className="w-full h-8 pl-8 pr-3 text-[12.5px] bg-[#F8FAFC] border border-[#DCE2EC] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4C5AFF]"
              />
            </div>
          </div>

          <div className="max-h-[240px] overflow-y-auto p-1.5 space-y-2">
            {filteredTags.department.length === 0 &&
              filteredTags.process.length === 0 && (
                <div className="py-6 px-3 text-center">
                  <AlertCircle className="w-5 h-5 text-[#94A3B8] mx-auto mb-1.5" />
                  <p className="text-[12.5px] font-medium text-[#334155]">
                    {mode === "remove"
                      ? "No assigned tags found on selection"
                      : "No tags match your search"}
                  </p>
                </div>
              )}

            {(
              [
                {
                  key: "Department",
                  items: filteredTags.department,
                  icon: Building2,
                },
                {
                  key: "Process",
                  items: filteredTags.process,
                  icon: GitBranch,
                },
              ] as const
            ).map((group) => {
              if (group.items.length === 0) return null;
              const GroupIcon = group.icon;
              return (
                <div key={group.key}>
                  <div className="px-2 py-1 flex items-center gap-1.5 text-[10.5px] font-semibold text-[#64748B]">
                    <GroupIcon className="w-3 h-3" />
                    {group.key}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((tag) => {
                      const staged = stagedTagIds.includes(tag.id);
                      const countOnSelection = tagPresenceCounts[tag.id] ?? 0;
                      const allHaveIt =
                        mode === "add" &&
                        countOnSelection === editableWorkflows.length;
                      const someHaveIt =
                        countOnSelection > 0 &&
                        countOnSelection < editableWorkflows.length;
                      const palette = TAG_COLORS[tag.color];

                      return (
                        <button
                          key={tag.id}
                          type="button"
                          disabled={allHaveIt}
                          onClick={() => toggleStaged(tag.id)}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-left transition-colors ${
                            allHaveIt
                              ? "opacity-60 cursor-not-allowed bg-[#F8FAFC]"
                              : staged
                              ? "bg-[#EEF2FF] cursor-pointer"
                              : "hover:bg-[#F8FAFC] cursor-pointer"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
                                staged || allHaveIt
                                  ? mode === "remove"
                                    ? "bg-[#DC2626] border-[#DC2626] text-white"
                                    : "bg-[#4C5AFF] border-[#4C5AFF] text-white"
                                  : someHaveIt && mode === "add"
                                  ? "bg-[#E0E7FF] border-[#818CF8] text-[#4C5AFF]"
                                  : "bg-white border-[#CBD5E1]"
                              }`}
                            >
                              {staged || allHaveIt ? (
                                <Check className="w-3 h-3 stroke-[2.5]" />
                              ) : someHaveIt && mode === "add" ? (
                                <Minus className="w-3 h-3 stroke-[2.5]" />
                              ) : null}
                            </span>
                            <span
                              style={{ backgroundColor: palette.dot }}
                              className="w-2 h-2 rounded-full shrink-0"
                            />
                            <span className="text-[12.5px] font-medium text-[#0F172A] truncate">
                              {tag.name}
                            </span>
                          </span>
                          <span className="text-[11px] text-[#64748B] shrink-0 pl-2">
                            {allHaveIt
                              ? "On all"
                              : countOnSelection > 0
                              ? `${countOnSelection}/${editableWorkflows.length}`
                              : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Confirmation Footer */}
          <div className="px-3 py-2.5 border-t border-[#E4E8F0] bg-[#F8FAFC] space-y-2">
            {stagedTagIds.length > 0 && (
              <p className="text-[11px] text-[#475569]">
                {mode === "add"
                  ? `Ready to add ${stagedTagIds.length} tag${
                      stagedTagIds.length > 1 ? "s" : ""
                    } to ${editableWorkflows.length} workflow${
                      editableWorkflows.length > 1 ? "s" : ""
                    } (existing tags kept).`
                  : `Ready to remove ${stagedTagIds.length} tag${
                      stagedTagIds.length > 1 ? "s" : ""
                    } from selection (workflows stay intact).`}
              </p>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] text-[#64748B]">
                {stagedTagIds.length === 0
                  ? "Select 1+ tags"
                  : `${stagedTagIds.length} tag${
                      stagedTagIds.length > 1 ? "s" : ""
                    } staged`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="h-7 px-2.5 rounded-md border border-[#DCE2EC] bg-white text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={stagedTagIds.length === 0}
                  onClick={handleConfirm}
                  className={`h-7 px-3 rounded-md text-white text-[12px] font-medium disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${
                    mode === "remove"
                      ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                      : "bg-[#4C5AFF] hover:bg-[#124ACC]"
                  }`}
                >
                  {mode === "add" ? "Apply Tags" : "Remove Selected"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
