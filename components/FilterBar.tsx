"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Settings2,
  X,
} from "lucide-react";
import { TAG_COLORS } from "@/data/seed";
import type {
  FilterMatchMode,
  FilterState,
  GroupByOption,
  Tag,
  TagCategory,
  WorkflowType,
  SortOption,
} from "@/types/workflow";

interface FilterBarProps {
  tags: Tag[];
  usageCounts: Record<string, number>;
  filters: FilterState;
  totalCount: number;
  filteredCount: number;
  visibleAllSelected: boolean;
  visibleSomeSelected: boolean;
  selectedCount: number;
  hasVisibleRows: boolean;
  onToggleSelectAllVisible: () => void;
  onUpdateFilters: (updater: (prev: FilterState) => FilterState) => void;
  onClearAllFilters: () => void;
  onOpenTagManager: () => void;
}

const WORKFLOW_TYPES: WorkflowType[] = [
  "Approval",
  "Sync",
  "Alert",
  "Automation",
];

type OpenDropdown = "department" | "process" | "type" | "presets" | null;

export function FilterBar({
  tags,
  usageCounts,
  filters,
  totalCount,
  filteredCount,
  visibleAllSelected,
  visibleSomeSelected,
  selectedCount,
  hasVisibleRows,
  onToggleSelectAllVisible,
  onUpdateFilters,
  onClearAllFilters,
  onOpenTagManager,
}: FilterBarProps) {
  const [openMenu, setOpenMenu] = useState<OpenDropdown>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    if (openMenu) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }
  }, [openMenu]);

  const deptTags = useMemo(
    () =>
      tags
        .filter((t) => t.category === "Department")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [tags]
  );

  const procTags = useMemo(
    () =>
      tags
        .filter((t) => t.category === "Process")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [tags]
  );

  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);

  const selectedDeptCount = filters.tagIds.filter(
    (id) => tagMap.get(id)?.category === "Department"
  ).length;
  const selectedProcCount = filters.tagIds.filter(
    (id) => tagMap.get(id)?.category === "Process"
  ).length;

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.tagIds.length > 0 ||
    filters.workflowTypes.length > 0 ||
    filters.untaggedOnly;

  const toggleTagFilter = (tagId: string) => {
    onUpdateFilters((prev) => {
      const exists = prev.tagIds.includes(tagId);
      return {
        ...prev,
        untaggedOnly: false,
        tagIds: exists
          ? prev.tagIds.filter((id) => id !== tagId)
          : [...prev.tagIds, tagId],
      };
    });
  };

  const toggleTypeFilter = (type: WorkflowType) => {
    onUpdateFilters((prev) => {
      const exists = prev.workflowTypes.includes(type);
      return {
        ...prev,
        workflowTypes: exists
          ? prev.workflowTypes.filter((t) => t !== type)
          : [...prev.workflowTypes, type],
      };
    });
  };

  const applyScenarioPreset = (preset: "sales" | "o2c" | "finance-approval" | "untagged") => {
    const salesTag = tags.find(
      (t) => t.category === "Department" && t.name === "Sales"
    );
    const o2cTag = tags.find(
      (t) => t.category === "Process" && t.name === "Order-to-Cash"
    );
    const financeTag = tags.find(
      (t) => t.category === "Department" && t.name === "Finance"
    );

    onUpdateFilters((prev) => {
      if (preset === "sales") {
        return {
          ...prev,
          search: "",
          untaggedOnly: false,
          workflowTypes: [],
          tagIds: salesTag ? [salesTag.id] : [],
        };
      }
      if (preset === "o2c") {
        return {
          ...prev,
          search: "",
          untaggedOnly: false,
          workflowTypes: [],
          tagIds: o2cTag ? [o2cTag.id] : [],
        };
      }
      if (preset === "finance-approval") {
        return {
          ...prev,
          search: "",
          untaggedOnly: false,
          tagIds: financeTag ? [financeTag.id] : [],
          workflowTypes: ["Approval"],
          matchMode: "faceted",
        };
      }
      return {
        ...prev,
        search: "",
        tagIds: [],
        workflowTypes: [],
        untaggedOnly: true,
      };
    });
    setOpenMenu(null);
  };

  const activeFilterUnitCount =
    filters.tagIds.length +
    filters.workflowTypes.length +
    (filters.untaggedOnly ? 1 : 0);

  return (
    <div ref={barRef} className="space-y-2.5">
      {/* Main Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 py-1">
        {/* Left: Select all + Filter dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Select All Checkbox */}
          <label
            title="Select or deselect all visible workflows"
            className={`inline-flex items-center gap-2 h-8 px-2.5 rounded-md border text-[12.5px] font-medium cursor-pointer select-none transition-colors ${
              selectedCount > 0
                ? "border-[#4C5AFF] bg-white text-[#4C5AFF]"
                : "border-[#DCE2EC] bg-white hover:bg-[#F8FAFC] text-[#334155]"
            }`}
          >
            <input
              type="checkbox"
              disabled={!hasVisibleRows}
              checked={hasVisibleRows && visibleAllSelected}
              ref={(el) => {
                if (el) el.indeterminate = visibleSomeSelected && !visibleAllSelected;
              }}
              onChange={onToggleSelectAllVisible}
              className="w-3.5 h-3.5 rounded-[4px] border-[#CBD5E1] accent-[#4C5AFF] cursor-pointer"
            />
            <span className="hidden sm:inline">
              {selectedCount > 0 ? `Selected (${selectedCount})` : "Select all"}
            </span>
          </label>

          {/* Department Dropdown */}
          <div className="relative">
            <FilterTriggerButton
              label="Department"
              count={selectedDeptCount}
              active={openMenu === "department" || selectedDeptCount > 0}
              onClick={() =>
                setOpenMenu((m) => (m === "department" ? null : "department"))
              }
            />
            {openMenu === "department" && (
              <TagFilterDropdown
                title="Filter by Department"
                category="Department"
                tags={deptTags}
                selectedIds={filters.tagIds}
                usageCounts={usageCounts}
                onToggle={toggleTagFilter}
                onClearCategory={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    tagIds: prev.tagIds.filter(
                      (id) => tagMap.get(id)?.category !== "Department"
                    ),
                  }))
                }
                onOpenTagManager={() => {
                  setOpenMenu(null);
                  onOpenTagManager();
                }}
              />
            )}
          </div>

          {/* Process Dropdown */}
          <div className="relative">
            <FilterTriggerButton
              label="Process"
              count={selectedProcCount}
              active={openMenu === "process" || selectedProcCount > 0}
              onClick={() =>
                setOpenMenu((m) => (m === "process" ? null : "process"))
              }
            />
            {openMenu === "process" && (
              <TagFilterDropdown
                title="Filter by Process"
                category="Process"
                tags={procTags}
                selectedIds={filters.tagIds}
                usageCounts={usageCounts}
                onToggle={toggleTagFilter}
                onClearCategory={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    tagIds: prev.tagIds.filter(
                      (id) => tagMap.get(id)?.category !== "Process"
                    ),
                  }))
                }
                onOpenTagManager={() => {
                  setOpenMenu(null);
                  onOpenTagManager();
                }}
              />
            )}
          </div>

          {/* Workflow Type Dropdown */}
          <div className="relative">
            <FilterTriggerButton
              label="Workflow Type"
              count={filters.workflowTypes.length}
              active={
                openMenu === "type" || filters.workflowTypes.length > 0
              }
              onClick={() => setOpenMenu((m) => (m === "type" ? null : "type"))}
            />
            {openMenu === "type" && (
              <div className="absolute left-0 top-full mt-1.5 z-40 w-[215px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] p-1.5">
                <div className="px-2 py-1 text-[10.5px] font-semibold text-[#64748B]">
                  Workflow Type
                </div>
                {WORKFLOW_TYPES.map((type) => {
                  const checked = filters.workflowTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleTypeFilter(type)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer ${
                        checked
                          ? "bg-[#EEF2FF] text-[#4C5AFF] font-medium"
                          : "text-[#334155] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span>{type}</span>
                      <span
                        className={`w-4 h-4 rounded-[4px] border flex items-center justify-center ${
                          checked
                            ? "bg-[#4C5AFF] border-[#4C5AFF] text-white"
                            : "bg-white border-[#CBD5E1]"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Untagged toggle */}
          <button
            type="button"
            onClick={() =>
              onUpdateFilters((prev) => ({
                ...prev,
                untaggedOnly: !prev.untaggedOnly,
                tagIds: !prev.untaggedOnly ? [] : prev.tagIds,
              }))
            }
            className={`h-8 px-2.5 rounded-md border text-[12.5px] font-medium transition-colors cursor-pointer ${
              filters.untaggedOnly
                ? "bg-white border-[#4C5AFF] text-[#4C5AFF]"
                : "bg-white border-[#DCE2EC] text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            Untagged
          </button>

          {/* Saved Views / Quick Scenarios */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "presets" ? null : "presets"))
              }
              className="h-8 px-2.5 rounded-md border border-[#DCE2EC] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-medium text-[#334155] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Views</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {openMenu === "presets" && (
              <div className="absolute left-0 top-full mt-1.5 z-40 w-[250px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] p-1.5">
                <div className="px-2 py-1 text-[10.5px] font-semibold text-[#64748B]">
                  Saved Filter Views
                </div>
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("sales")}
                  className="w-full text-left px-2 py-1.5 rounded-md hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#0F172A]">
                    Department = Sales
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    All Sales team workflows
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("o2c")}
                  className="w-full text-left px-2 py-1.5 rounded-md hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#0F172A]">
                    Process = Order-to-Cash
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Order, Invoice, Inventory &amp; Shipping
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("finance-approval")}
                  className="w-full text-left px-2 py-1.5 rounded-md hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#0F172A]">
                    Finance + Approval
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Department = Finance &amp; Type = Approval
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("untagged")}
                  className="w-full text-left px-2 py-1.5 rounded-md hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#0F172A]">
                    Needs Tagging (Untagged)
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Workflows with zero tags assigned
                  </p>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Group and sort */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center h-8 rounded-md border border-[#DCE2EC] bg-white px-2.5 gap-1.5 text-[12.5px]">
            <span className="text-[#64748B] hidden sm:inline">Group:</span>
            <select
              aria-label="Group workflows by"
              value={filters.groupBy}
              onChange={(e) =>
                onUpdateFilters((prev) => ({
                  ...prev,
                  groupBy: e.target.value as GroupByOption,
                }))
              }
              className="bg-transparent font-medium text-[#0F172A] focus:outline-none cursor-pointer pr-1"
            >
              <option value="none">None</option>
              <option value="department">Department</option>
              <option value="process">Process</option>
            </select>
          </div>

          <div className="inline-flex items-center h-8 rounded-md border border-[#DCE2EC] bg-white px-2.5 gap-1.5 text-[12.5px]">
            <span className="text-[#64748B] hidden sm:inline">Sort:</span>
            <select
              aria-label="Sort workflows by"
              value={filters.sortBy}
              onChange={(e) =>
                onUpdateFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as SortOption,
                }))
              }
              className="bg-transparent font-medium text-[#0F172A] focus:outline-none cursor-pointer pr-1"
            >
              <option value="modified">Last modified</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips Row */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E4E8F0]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11.5px] font-medium text-[#64748B] mr-1">
              Active filters:
            </span>

            {filters.search.trim() && (
              <ActiveChip
                label={`Search: "${filters.search.trim()}"`}
                onRemove={() =>
                  onUpdateFilters((prev) => ({ ...prev, search: "" }))
                }
              />
            )}

            {filters.untaggedOnly && (
              <ActiveChip
                label="Untagged only"
                onRemove={() =>
                  onUpdateFilters((prev) => ({ ...prev, untaggedOnly: false }))
                }
              />
            )}

            {filters.tagIds.map((tagId) => {
              const tag = tagMap.get(tagId);
              if (!tag) return null;
              const palette = TAG_COLORS[tag.color];
              return (
                <span
                  key={tagId}
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }}
                  className="inline-flex items-center gap-1 h-[24px] px-2 rounded-md border text-[11.5px] font-medium"
                >
                  <span className="opacity-70">{tag.category}:</span>
                  <span>{tag.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleTagFilter(tagId)}
                    aria-label={`Remove ${tag.name} filter`}
                    className="ml-0.5 opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}

            {filters.workflowTypes.map((type) => (
              <ActiveChip
                key={type}
                label={`Type: ${type}`}
                onRemove={() => toggleTypeFilter(type)}
              />
            ))}

            {activeFilterUnitCount >= 2 && (
              <div className="inline-flex items-center gap-1 ml-1 pl-2 border-l border-[#DCE2EC]">
                <span className="text-[11px] text-[#64748B]">Match:</span>
                <select
                  aria-label="Filter match logic"
                  value={filters.matchMode}
                  onChange={(e) =>
                    onUpdateFilters((prev) => ({
                      ...prev,
                      matchMode: e.target.value as FilterMatchMode,
                    }))
                  }
                  className="h-6 px-1.5 rounded border border-[#DCE2EC] bg-white text-[11px] font-medium text-[#334155] focus:outline-none focus:border-[#4C5AFF] cursor-pointer"
                >
                  <option value="faceted">All groups (AND)</option>
                  <option value="all">Every tag (Strict AND)</option>
                  <option value="any">Any tag (OR)</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <span className="text-[11.5px] text-[#64748B] tabular-nums">
              Showing <strong className="text-[#0F172A]">{filteredCount}</strong>{" "}
              of {totalCount}
            </span>
            <button
              type="button"
              onClick={onClearAllFilters}
              className="text-[12px] font-medium text-[#4C5AFF] hover:text-[#124ACC] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterTriggerButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-8 px-2.5 rounded-md border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
        active
          ? "bg-white border-[#4C5AFF] text-[#4C5AFF]"
          : "bg-white border-[#DCE2EC] text-[#334155] hover:bg-[#F8FAFC]"
      }`}
    >
      <span>{label}</span>
      {count > 0 && (
        <span className="px-1.5 py-0.2 rounded-full bg-[#4C5AFF] text-white text-[10.5px] leading-tight tabular-nums">
          {count}
        </span>
      )}
      <ChevronDown className="w-3 h-3 opacity-60" />
    </button>
  );
}

function TagFilterDropdown({
  title,
  category,
  tags,
  selectedIds,
  usageCounts,
  onToggle,
  onClearCategory,
  onOpenTagManager,
}: {
  title: string;
  category: TagCategory;
  tags: Tag[];
  selectedIds: string[];
  usageCounts: Record<string, number>;
  onToggle: (id: string) => void;
  onClearCategory: () => void;
  onOpenTagManager: () => void;
}) {
  const [search, setSearch] = useState("");
  const selectedSet = new Set(selectedIds);
  const filtered = tags.filter((t) =>
    t.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const selectedInCat = tags.filter((t) => selectedSet.has(t.id)).length;

  return (
    <div className="absolute left-0 top-full mt-1.5 z-40 w-[260px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] overflow-hidden">
      <div className="px-3 py-2 border-b border-[#F1F5F9] flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[#64748B]">
          {title}
        </span>
        {selectedInCat > 0 && (
          <button
            type="button"
            onClick={onClearCategory}
            className="text-[11px] font-medium text-[#4C5AFF] hover:underline cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="p-2 border-b border-[#F1F5F9]">
        <div className="relative">
          <input
            type="text"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${category.toLowerCase()} tags...`}
            className="w-full h-7 pl-2.5 pr-7 text-[12px] bg-[#F8FAFC] border border-[#DCE2EC] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#4C5AFF]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear filter search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[210px] overflow-y-auto p-1.5 space-y-0.5">
        {filtered.length === 0 ? (
          <p className="py-4 text-center text-[12px] text-[#64748B]">
            No matching tags
          </p>
        ) : (
          filtered.map((tag) => {
            const checked = selectedSet.has(tag.id);
            const palette = TAG_COLORS[tag.color];
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onToggle(tag.id)}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer ${
                  checked
                    ? "bg-[#F5F7FF] text-[#0F172A] font-medium"
                    : "text-[#334155] hover:bg-[#F8FAFC]"
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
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
                  <span className="truncate">{tag.name}</span>
                </span>
                <span className="text-[11px] text-[#94A3B8] tabular-nums pl-2">
                  {usageCounts[tag.id] ?? 0}
                </span>
              </button>
            );
          })
        )}
      </div>

      <div className="px-2.5 py-2 border-t border-[#F1F5F9] bg-[#F8FAFC] flex items-center justify-between">
        <span className="text-[10.5px] text-[#64748B]">
          Select multiple to match any
        </span>
        <button
          type="button"
          onClick={onOpenTagManager}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4C5AFF] hover:underline cursor-pointer"
        >
          <Settings2 className="w-3 h-3" />
          Manage tags
        </button>
      </div>
    </div>
  );
}

function ActiveChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 h-[24px] px-2 rounded-md bg-white border border-[#DCE2EC] text-[11.5px] font-medium text-[#0F172A]">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}
