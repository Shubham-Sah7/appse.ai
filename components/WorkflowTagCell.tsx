"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Plus, Tag as TagIcon, X } from "lucide-react";
import { InlineTagPopover } from "@/components/InlineTagPopover";
import { TagBadge } from "@/components/TagBadge";
import type { Tag, TagCategory, TagColorId } from "@/types/workflow";

interface WorkflowTagCellProps {
  workflowId: string;
  workflowName: string;
  tagIds: string[];
  allTags: Tag[];
  usageCounts: Record<string, number>;
  readOnly: boolean;
  isProtected?: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleTag: (tagId: string) => void;
  onCreateAndAssignTag: (input: {
    name: string;
    category: TagCategory;
    color: TagColorId;
  }) => Tag | null;
  onOpenTagManager: () => void;
  onRestrictedAttempt: () => void;
}

const MAX_VISIBLE_TAGS = 3;

export function WorkflowTagCell({
  workflowName,
  tagIds,
  allTags,
  usageCounts,
  readOnly,
  isProtected,
  isOpen,
  onOpenChange,
  onToggleTag,
  onCreateAndAssignTag,
  onOpenTagManager,
  onRestrictedAttempt,
}: WorkflowTagCellProps) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);

  useEffect(() => {
    if (!overflowOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        overflowRef.current &&
        !overflowRef.current.contains(e.target as Node)
      ) {
        setOverflowOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [overflowOpen]);

  const resolvedTags = useMemo(() => {
    const map = new Map(allTags.map((t) => [t.id, t]));
    const list = tagIds
      .map((id) => map.get(id))
      .filter((t): t is Tag => Boolean(t));
    // Display Department first, then Process for fast scanning
    return list.sort((a, b) => {
      if (a.category === b.category) return a.name.localeCompare(b.name);
      return a.category === "Department" ? -1 : 1;
    });
  }, [allTags, tagIds]);

  const visibleTags = resolvedTags.slice(0, MAX_VISIBLE_TAGS);
  const overflowTags = resolvedTags.slice(MAX_VISIBLE_TAGS);
  const overflowCount = overflowTags.length;

  const handleOpenPicker = () => {
    if (readOnly) {
      onRestrictedAttempt();
      return;
    }
    setOverflowOpen(false);
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 360 && rect.top > 360);
    }
    onOpenChange(!isOpen);
  };

  return (
    <div ref={triggerRef} className="relative flex items-center flex-wrap gap-1.5">
      {resolvedTags.length === 0 ? (
        <button
          type="button"
          onClick={handleOpenPicker}
          className={`inline-flex items-center gap-1 h-[22px] px-2 rounded-[5px] border border-dashed text-[11.5px] transition-colors ${
            readOnly
              ? "border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
              : "border-[#CBD5E1] text-[#64748B] hover:border-[#4C5AFF] hover:text-[#4C5AFF] hover:bg-[#F5F7FF] cursor-pointer"
          }`}
        >
          {readOnly ? (
            <>
              <Lock className="w-2.5 h-2.5" />
              <span>No tags</span>
            </>
          ) : (
            <>
              <Plus className="w-3 h-3" />
              <span>Add tag</span>
            </>
          )}
        </button>
      ) : (
        <>
          {visibleTags.map((tag) => (
            <TagBadge
              key={tag.id}
              tag={tag}
              readOnly={readOnly}
              onClick={handleOpenPicker}
              onRemove={() => {
                if (readOnly) {
                  onRestrictedAttempt();
                  return;
                }
                onToggleTag(tag.id);
              }}
            />
          ))}

          {overflowCount > 0 && (
            <div ref={overflowRef} className="relative inline-flex">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenChange(false);
                  setOverflowOpen((prev) => !prev);
                }}
                title={`${overflowCount} more tags — click to view all ${resolvedTags.length} tags`}
                className="inline-flex items-center gap-1 h-[22px] px-2 rounded-[5px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#EEF2FF] hover:border-[#A5B4FC] text-[11.5px] font-semibold text-[#475569] hover:text-[#4C5AFF] transition-colors cursor-pointer"
              >
                +{overflowCount}
              </button>

              {overflowOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-full mt-1.5 z-40 w-[290px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] p-3"
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F1F5F9]">
                    <span className="text-[11.5px] font-semibold text-[#0F172A] flex items-center gap-1.5">
                      <TagIcon className="w-3.5 h-3.5 text-[#4C5AFF]" />
                      All tags ({resolvedTags.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setOverflowOpen(false)}
                      aria-label="Close all tags popover"
                      className="p-0.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[210px] overflow-y-auto">
                    {(["Department", "Process"] as const).map((cat) => {
                      const catTags = resolvedTags.filter(
                        (t) => t.category === cat
                      );
                      if (catTags.length === 0) return null;
                      return (
                        <div key={cat}>
                          <p className="text-[10px] font-semibold text-[#64748B] mb-1">
                            {cat} ({catTags.length})
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {catTags.map((t) => (
                              <TagBadge
                                key={t.id}
                                tag={t}
                                readOnly={readOnly}
                                onRemove={() => {
                                  if (readOnly) {
                                    onRestrictedAttempt();
                                    return;
                                  }
                                  onToggleTag(t.id);
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!readOnly && (
                    <div className="mt-2.5 pt-2 border-t border-[#F1F5F9] flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setOverflowOpen(false);
                          handleOpenPicker();
                        }}
                        className="text-[11.5px] font-medium text-[#4C5AFF] hover:underline cursor-pointer"
                      >
                        Edit tags in selector
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Compact + Add button on tagged rows */}
          <button
            type="button"
            onClick={handleOpenPicker}
            title={
              readOnly
                ? isProtected
                  ? "Protected workflow (Admin only)"
                  : "Read-only role"
                : "Assign or remove tags"
            }
            aria-label="Edit workflow tags"
            className={`inline-flex items-center justify-center w-[22px] h-[22px] rounded-[5px] border transition-colors ${
              readOnly
                ? "border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed"
                : "border-transparent hover:border-[#CBD5E1] text-[#64748B] hover:text-[#4C5AFF] hover:bg-[#F5F7FF] cursor-pointer"
            }`}
          >
            {readOnly ? (
              <Lock className="w-2.5 h-2.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </button>
        </>
      )}

      {isOpen && !readOnly && (
        <InlineTagPopover
          workflowName={workflowName}
          assignedTagIds={tagIds}
          allTags={allTags}
          usageCounts={usageCounts}
          openUpward={openUpward}
          onToggleTag={onToggleTag}
          onCreateAndAssignTag={onCreateAndAssignTag}
          onOpenTagManager={onOpenTagManager}
          onClose={() => onOpenChange(false)}
        />
      )}
    </div>
  );
}
