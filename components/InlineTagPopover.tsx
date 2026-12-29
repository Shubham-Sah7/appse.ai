"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  Building2,
  Check,
  GitBranch,
  Plus,
  Search,
  Settings2,
  X,
} from "lucide-react";
import { TAG_COLOR_LIST, TAG_COLORS } from "@/data/seed";
import {
  findExactDuplicateTag,
  findSimilarTag,
  sortTagsByCategoryAndName,
} from "@/lib/tag-utils";
import type { Tag, TagCategory, TagColorId } from "@/types/workflow";

interface InlineTagPopoverProps {
  workflowName: string;
  assignedTagIds: string[];
  allTags: Tag[];
  usageCounts: Record<string, number>;
  anchorRef?: React.RefObject<HTMLElement | null>;
  onToggleTag: (tagId: string) => void;
  onCreateAndAssignTag: (input: {
    name: string;
    category: TagCategory;
    color: TagColorId;
  }) => Tag | null;
  onOpenTagManager: () => void;
  onClose: () => void;
}

export function InlineTagPopover({
  workflowName,
  assignedTagIds,
  allTags,
  usageCounts,
  anchorRef,
  onToggleTag,
  onCreateAndAssignTag,
  onOpenTagManager,
  onClose,
}: InlineTagPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [query, setQuery] = useState("");
  const [createMode, setCreateMode] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<TagCategory>("Department");
  const [newColor, setNewColor] = useState<TagColorId>("indigo");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  // Position upward/downward dynamically without triggering React re-renders
  useLayoutEffect(() => {
    const el = popoverRef.current;
    const anchor = anchorRef?.current;
    if (!el || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldFlipUp = spaceBelow < 360 && rect.top > 360;
    if (shouldFlipUp) {
      el.style.top = "auto";
      el.style.bottom = "100%";
      el.style.marginTop = "0px";
      el.style.marginBottom = "6px";
    } else {
      el.style.bottom = "auto";
      el.style.top = "100%";
      el.style.marginBottom = "0px";
      el.style.marginTop = "6px";
    }
  }, [anchorRef]);

  // Autofocus search field, Escape, and outside click (ignoring anchor trigger)
  useEffect(() => {
    searchInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (createMode) {
          setCreateMode(false);
        } else {
          onClose();
        }
      }
    }
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        !(anchorRef?.current && anchorRef.current.contains(target))
      ) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [onClose, createMode, anchorRef]);

  const assignedSet = useMemo(() => new Set(assignedTagIds), [assignedTagIds]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matching = q
      ? allTags.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        )
      : allTags;
    return sortTagsByCategoryAndName(matching);
  }, [allTags, query]);

  const flatFilteredTags = useMemo(
    () => [...filteredGroups.department, ...filteredGroups.process],
    [filteredGroups]
  );

  const clampedHighlightIndex =
    flatFilteredTags.length === 0
      ? -1
      : Math.min(highlightedIndex, flatFilteredTags.length - 1);

  useEffect(() => {
    if (clampedHighlightIndex < 0) return;
    optionRefs.current[clampedHighlightIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [clampedHighlightIndex]);

  const assignedTags = useMemo(
    () => allTags.filter((t) => assignedSet.has(t.id)),
    [allTags, assignedSet]
  );

  const exactMatchForQuery = useMemo(
    () => findExactDuplicateTag(query, allTags),
    [query, allTags]
  );

  const exactDuplicateInCreate = useMemo(
    () => findExactDuplicateTag(newName, allTags),
    [newName, allTags]
  );

  const similarInCreate = useMemo(
    () => findSimilarTag(newName, allTags),
    [newName, allTags]
  );

  const startInlineCreate = (seedName?: string) => {
    setNewName((seedName ?? query).trim());
    setCreateMode(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || exactDuplicateInCreate) return;
    const created = onCreateAndAssignTag({
      name: trimmed,
      category: newCategory,
      color: newColor,
    });
    if (created) {
      setQuery("");
      setNewName("");
      setCreateMode(false);
      searchInputRef.current?.focus();
    }
  };

  const hasAnyResults =
    filteredGroups.department.length > 0 || filteredGroups.process.length > 0;

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Assign tags to ${workflowName}`}
      onClick={(e) => e.stopPropagation()}
      className="absolute left-0 top-full mt-1.5 z-50 w-[320px] sm:w-[340px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] overflow-hidden"
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-[#0F172A] truncate">
            Assign tags · {workflowName}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tag selector"
          className="p-0.5 rounded text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Assigned Quick Strip */}
      {assignedTags.length > 0 && !createMode && (
        <div className="px-3 py-2 border-b border-[#F1F5F9] bg-white">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10.5px] font-medium text-[#64748B]">
              Assigned ({assignedTags.length})
            </span>
          </div>
          <div className="flex flex-wrap gap-1 max-h-[68px] overflow-y-auto">
            {assignedTags.map((tag) => {
              const palette = TAG_COLORS[tag.color];
              return (
                <span
                  key={tag.id}
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                  className={`inline-flex items-center gap-1.5 h-[20px] px-1.5 border text-[11px] font-medium ${
                    tag.category === "Process" ? "rounded-full" : "rounded-[5px]"
                  }`}
                >
                  <span
                    style={{ backgroundColor: palette.dot }}
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                  />
                  <span className="truncate max-w-[120px]">{tag.name}</span>
                  <button
                    type="button"
                    onClick={() => onToggleTag(tag.id)}
                    aria-label={`Remove ${tag.name}`}
                    className="opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Search Bar */}
      {!createMode && (
        <div className="p-2 border-b border-[#F1F5F9]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlightedIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (flatFilteredTags.length > 0) {
                    setHighlightedIndex((i) =>
                      i + 1 >= flatFilteredTags.length ? 0 : i + 1
                    );
                  }
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (flatFilteredTags.length > 0) {
                    setHighlightedIndex((i) =>
                      i - 1 < 0 ? flatFilteredTags.length - 1 : i - 1
                    );
                  }
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (
                    clampedHighlightIndex >= 0 &&
                    flatFilteredTags[clampedHighlightIndex]
                  ) {
                    onToggleTag(flatFilteredTags[clampedHighlightIndex].id);
                  } else if (query.trim() && !exactMatchForQuery) {
                    startInlineCreate(query);
                  }
                }
              }}
              placeholder="Search or create a tag (↑↓, Enter)..."
              className="w-full h-8 pl-8 pr-7 text-[12.5px] bg-[#F8FAFC] border border-[#DCE2EC] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear tag search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Grouped Tag List OR Inline Create Form */}
      {!createMode ? (
        <>
          <div className="max-h-[240px] overflow-y-auto p-1.5 space-y-2">
            {!hasAnyResults && (
              <div className="py-5 px-3 text-center">
                <p className="text-[12.5px] font-medium text-[#334155]">
                  No tags matching &ldquo;{query.trim()}&rdquo;
                </p>
                <p className="text-[11.5px] text-[#64748B] mt-0.5">
                  Create a new Department or Process tag below.
                </p>
              </div>
            )}

            {filteredGroups.department.length > 0 && (
              <div>
                <div className="px-2 py-1 text-[10.5px] font-semibold text-[#64748B]">
                  Department
                </div>
                <div className="space-y-0.5">
                  {filteredGroups.department.map((tag, idx) => (
                    <TagOptionRow
                      key={tag.id}
                      buttonRef={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      tag={tag}
                      checked={assignedSet.has(tag.id)}
                      highlighted={clampedHighlightIndex === idx}
                      usageCount={usageCounts[tag.id] ?? 0}
                      onToggle={() => onToggleTag(tag.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredGroups.process.length > 0 && (
              <div>
                <div className="px-2 py-1 text-[10.5px] font-semibold text-[#64748B]">
                  Process
                </div>
                <div className="space-y-0.5">
                  {filteredGroups.process.map((tag, idx) => (
                    <TagOptionRow
                      key={tag.id}
                      buttonRef={(el) => {
                        optionRefs.current[
                          filteredGroups.department.length + idx
                        ] = el;
                      }}
                      tag={tag}
                      checked={assignedSet.has(tag.id)}
                      highlighted={
                        clampedHighlightIndex ===
                        filteredGroups.department.length + idx
                      }
                      usageCount={usageCounts[tag.id] ?? 0}
                      onToggle={() => onToggleTag(tag.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer: Inline Create CTA or Quick Manage */}
          <div className="p-2 border-t border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
            {query.trim() && !exactMatchForQuery ? (
              <button
                type="button"
                onClick={() => startInlineCreate(query)}
                className="flex-1 flex items-center gap-1.5 px-2.5 h-7 rounded-md bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4C5AFF] text-[12px] font-medium transition-colors cursor-pointer truncate"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Create &ldquo;{query.trim()}&rdquo;
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startInlineCreate("")}
                className="flex items-center gap-1.5 px-2 h-7 rounded-md text-[#4C5AFF] hover:bg-[#EEF2FF] text-[12px] font-medium transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create new tag
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTagManager();
              }}
              className="flex items-center gap-1 px-2 h-7 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 text-[11.5px] font-medium transition-colors cursor-pointer shrink-0"
            >
              <Settings2 className="w-3 h-3" />
              Manage
            </button>
          </div>
        </>
      ) : (
        /* Inline Tag Creation Form */
        <form onSubmit={handleCreateSubmit} className="p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-[#0F172A]">
              Create new tag
            </span>
            <button
              type="button"
              onClick={() => setCreateMode(false)}
              className="text-[11.5px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              Back to list
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#475569] mb-1">
              Tag name
            </label>
            <input
              type="text"
              autoFocus
              maxLength={40}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Procurement, Q4 Audit..."
              className="w-full h-8 px-2.5 text-[12.5px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15"
            />
          </div>

          {/* Duplicate / Similarity Warning */}
          {exactDuplicateInCreate && (
            <div className="p-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[11.5px] flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">
                  &ldquo;{exactDuplicateInCreate.name}&rdquo; already exists in{" "}
                  {exactDuplicateInCreate.category}.
                </p>
                {!assignedSet.has(exactDuplicateInCreate.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleTag(exactDuplicateInCreate.id);
                      setCreateMode(false);
                      setQuery("");
                    }}
                    className="mt-1 font-semibold underline text-[#B91C1C] cursor-pointer"
                  >
                    Apply existing &ldquo;{exactDuplicateInCreate.name}&rdquo;
                  </button>
                )}
              </div>
            </div>
          )}

          {!exactDuplicateInCreate && similarInCreate && (
            <div className="p-2 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[11.5px] flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
              <div className="flex-1">
                <p>
                  Similar tag{" "}
                  <span className="font-semibold">
                    &ldquo;{similarInCreate.name}&rdquo;
                  </span>{" "}
                  already exists ({similarInCreate.category}).
                </p>
                {!assignedSet.has(similarInCreate.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleTag(similarInCreate.id);
                      setCreateMode(false);
                      setQuery("");
                    }}
                    className="mt-1 font-semibold underline text-[#B45309] cursor-pointer"
                  >
                    Use &ldquo;{similarInCreate.name}&rdquo; instead
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Category */}
          <div>
            <label className="block text-[11px] font-medium text-[#475569] mb-1">
              Category
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(["Department", "Process"] as TagCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewCategory(cat)}
                  className={`h-8 px-2.5 rounded-md border text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    newCategory === cat
                      ? "bg-[#EEF2FF] border-[#4C5AFF] text-[#4C5AFF]"
                      : "bg-white border-[#DCE2EC] text-[#475569] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {cat === "Department" ? (
                    <Building2 className="w-3.5 h-3.5" />
                  ) : (
                    <GitBranch className="w-3.5 h-3.5" />
                  )}
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Color Palette */}
          <div>
            <label className="block text-[11px] font-medium text-[#475569] mb-1.5">
              Tag color
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {TAG_COLOR_LIST.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setNewColor(c.id)}
                  title={c.label}
                  aria-label={`Select ${c.label} color`}
                  style={{ backgroundColor: c.swatch }}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    newColor === c.id
                      ? "ring-2 ring-offset-2 ring-[#4C5AFF] scale-105"
                      : "hover:scale-105 opacity-85 hover:opacity-100"
                  }`}
                >
                  {newColor === c.id && (
                    <Check className="w-3 h-3 text-white stroke-[2.5]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateMode(false)}
              className="h-8 px-3 rounded-md border border-[#DCE2EC] bg-white text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newName.trim() || Boolean(exactDuplicateInCreate)}
              className="h-8 px-3 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] disabled:opacity-45 disabled:pointer-events-none text-white text-[12px] font-medium cursor-pointer"
            >
              Create &amp; apply
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function TagOptionRow({
  tag,
  checked,
  highlighted = false,
  usageCount,
  buttonRef,
  onToggle,
}: {
  tag: Tag;
  checked: boolean;
  highlighted?: boolean;
  usageCount: number;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
}) {
  const palette = TAG_COLORS[tag.color];

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onToggle}
      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
        highlighted
          ? "bg-[#EEF2FF] ring-1 ring-[#C7D2FE]"
          : checked
          ? "bg-[#F5F7FF]"
          : "hover:bg-[#F8FAFC]"
      }`}
    >
      <span className="flex items-center gap-2 min-w-0">
        <span
          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
            checked
              ? "bg-[#4C5AFF] border-[#4C5AFF] text-white"
              : "bg-white border-[#CBD5E1]"
          }`}
        >
          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
        </span>
        <span
          style={{ backgroundColor: palette.dot }}
          className="w-2 h-2 rounded-full shrink-0"
        />
        <span className="text-[12.5px] font-medium text-[#0F172A] truncate">
          {tag.name}
        </span>
      </span>
      <span className="text-[11px] text-[#94A3B8] tabular-nums pl-2 shrink-0">
        {usageCount}
      </span>
    </button>
  );
}
