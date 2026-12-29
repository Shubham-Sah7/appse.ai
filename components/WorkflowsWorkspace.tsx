"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crown,
  Info,
  Plus,
  Search,
  Send,
  X,
} from "lucide-react";
import { AppsConnectMark } from "@/components/AppIcons";
import { BulkActionToolbar } from "@/components/BulkActionToolbar";
import { FilterBar } from "@/components/FilterBar";
import {
  CreateWorkflowModal,
  DeleteTagModal,
  MergeTagModal,
  TagEditorModal,
  WorkflowPreviewModal,
} from "@/components/Modals";
import { MobileNavTrigger } from "@/components/Sidebar";
import { TagBadge } from "@/components/TagBadge";
import { TagManagerView } from "@/components/TagManagerView";
import { WorkflowRow } from "@/components/WorkflowRow";
import {
  filterWorkflows,
  getTagUsageCounts,
  groupWorkflows,
  sortWorkflows,
} from "@/lib/tag-utils";
import {
  updateWorkspaceState,
  useWorkspaceStore,
} from "@/lib/workspace-store";
import type {
  ConnectorKey,
  FilterState,
  Tag,
  TagCategory,
  TagColorId,
  ToastMessage,
  UserRole,
  Workflow,
  WorkflowsTab,
  WorkflowType,
} from "@/types/workflow";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  tagIds: [],
  workflowTypes: [],
  untaggedOnly: false,
  matchMode: "faceted",
  groupBy: "none",
  sortBy: "modified",
};

interface WorkflowsWorkspaceProps {
  userRole: UserRole;
  wasReset?: boolean;
  startCreating?: boolean;
  onOpenMobileSidebar: () => void;
  onUpgradeClick: () => void;
}

export function WorkflowsWorkspace({
  userRole,
  wasReset = false,
  startCreating = false,
  onOpenMobileSidebar,
  onUpgradeClick,
}: WorkflowsWorkspaceProps) {
  const { workflows, tags } = useWorkspaceStore();

  const [activeTab, setActiveTab] = useState<WorkflowsTab>("all");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openTagPopoverWorkflowId, setOpenTagPopoverWorkflowId] = useState<
    string | null
  >(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Modals
  const [tagModalState, setTagModalState] = useState<
    { mode: "create" } | { mode: "edit"; tag: Tag } | null
  >(null);
  const [mergeTarget, setMergeTarget] = useState<{
    source: Tag;
    initialTargetId?: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Tag | null>(null);
  const [createWorkflowOpen, setCreateWorkflowOpen] = useState(startCreating);
  const [previewWorkflow, setPreviewWorkflow] = useState<Workflow | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>(() =>
    wasReset
      ? [
          {
            id: "toast-reset-initial",
            variant: "info",
            title: "Demo data restored",
            description:
              "Reset workflows and tags back to initial Appse AI sample set.",
          },
        ]
      : []
  );
  const toastTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const pushToast = (toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      delete toastTimersRef.current[id];
    }, 4500);
    toastTimersRef.current[id] = timer;
  };

  const dismissToast = (id: string) => {
    if (toastTimersRef.current[id]) {
      clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const allTabWorkflows = useMemo(
    () => workflows.filter((w) => !w.isSubmitted),
    [workflows]
  );

  const submittedTabWorkflows = useMemo(
    () => workflows.filter((w) => Boolean(w.isSubmitted)),
    [workflows]
  );

  const tabBaseWorkflows =
    activeTab === "submitted" ? submittedTabWorkflows : allTabWorkflows;

  const usageCounts = useMemo(
    () => getTagUsageCounts(allTabWorkflows),
    [allTabWorkflows]
  );

  const filteredWorkflows = useMemo(
    () => sortWorkflows(filterWorkflows(tabBaseWorkflows, tags, filters), filters.sortBy),
    [tabBaseWorkflows, tags, filters]
  );

  const groupedWorkflows = useMemo(
    () => groupWorkflows(filteredWorkflows, tags, filters.groupBy),
    [filteredWorkflows, tags, filters.groupBy]
  );

  const visibleWorkflowIds = useMemo(
    () => filteredWorkflows.map((w) => w.id),
    [filteredWorkflows]
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedWorkflows = useMemo(
    () => tabBaseWorkflows.filter((w) => selectedSet.has(w.id)),
    [tabBaseWorkflows, selectedSet]
  );

  const visibleSelectedCount = visibleWorkflowIds.filter((id) =>
    selectedSet.has(id)
  ).length;
  const visibleAllSelected =
    visibleWorkflowIds.length > 0 &&
    visibleSelectedCount === visibleWorkflowIds.length;
  const visibleSomeSelected = visibleSelectedCount > 0;

  const handleToggleSelectAllVisible = () => {
    if (visibleAllSelected) {
      const visibleSet = new Set(visibleWorkflowIds);
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...visibleWorkflowIds]))
      );
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRestrictedAttempt = (reason: string) => {
    pushToast({
      variant: "warning",
      title: "Permission restricted",
      description: reason,
    });
  };

  const handleToggleActive = (workflowId: string) => {
    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((w) =>
        w.id === workflowId ? { ...w, isActive: !w.isActive } : w
      ),
    }));
  };

  const handleToggleWorkflowTag = (workflowId: string, tagId: string) => {
    const tag = tags.find((t) => t.id === tagId);
    const targetWf = workflows.find((w) => w.id === workflowId);
    if (!targetWf || !tag) return;

    const alreadyAssigned = targetWf.tagIds.includes(tagId);
    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((wf) => {
        if (wf.id !== workflowId) return wf;
        return {
          ...wf,
          tagIds: alreadyAssigned
            ? wf.tagIds.filter((id) => id !== tagId)
            : [...wf.tagIds, tagId],
        };
      }),
    }));

    pushToast({
      variant: "success",
      title: alreadyAssigned
        ? `Removed "${tag.name}"`
        : `Assigned "${tag.name}"`,
      description: `${
        alreadyAssigned ? "Unassigned from" : "Saved to"
      } ${targetWf.name}.`,
    });
  };

  const handleCreateAndAssignTag = (
    workflowId: string,
    input: { name: string; category: TagCategory; color: TagColorId }
  ): Tag | null => {
    const newTag: Tag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: input.name.trim(),
      category: input.category,
      color: input.color,
      createdAt: new Date().toISOString(),
    };
    updateWorkspaceState((prev) => ({
      tags: [...prev.tags, newTag],
      workflows: prev.workflows.map((wf) =>
        wf.id === workflowId
          ? {
              ...wf,
              tagIds: [...wf.tagIds, newTag.id],
            }
          : wf
      ),
    }));

    pushToast({
      variant: "success",
      title: `Created & assigned "${newTag.name}"`,
      description: `Added to ${newTag.category} tags.`,
    });

    return newTag;
  };

  const handleCreateStandaloneTag = (input: {
    name: string;
    category: TagCategory;
    color: TagColorId;
  }): Tag => {
    const newTag: Tag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: input.name.trim(),
      category: input.category,
      color: input.color,
      createdAt: new Date().toISOString(),
    };
    updateWorkspaceState((prev) => ({
      ...prev,
      tags: [...prev.tags, newTag],
    }));
    pushToast({
      variant: "info",
      title: `Created "${newTag.name}"`,
      description: `Staged in ${newTag.category} tags for bulk apply.`,
    });
    return newTag;
  };

  const handleBulkAddTags = (workflowIds: string[], tagIdsToAdd: string[]) => {
    const targetSet = new Set(workflowIds);
    const previousTagsById = new Map(
      workflows
        .filter((w) => targetSet.has(w.id))
        .map((w) => [w.id, w.tagIds])
    );

    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((wf) => {
        if (!targetSet.has(wf.id)) return wf;
        const merged = Array.from(new Set([...wf.tagIds, ...tagIdsToAdd]));
        return { ...wf, tagIds: merged };
      }),
    }));

    pushToast({
      variant: "success",
      title: `Added ${tagIdsToAdd.length} tag${
        tagIdsToAdd.length > 1 ? "s" : ""
      } to ${workflowIds.length} workflow${workflowIds.length > 1 ? "s" : ""}`,
      description: "Existing tags were preserved.",
      actionLabel: "Undo",
      onAction: () => {
        updateWorkspaceState((prev) => ({
          ...prev,
          workflows: prev.workflows.map((wf) =>
            previousTagsById.has(wf.id)
              ? { ...wf, tagIds: previousTagsById.get(wf.id)! }
              : wf
          ),
        }));
        pushToast({
          variant: "info",
          title: "Bulk tag addition undone",
        });
      },
    });
  };

  const handleBulkRemoveTags = (
    workflowIds: string[],
    tagIdsToRemove: string[]
  ) => {
    const targetSet = new Set(workflowIds);
    const removeSet = new Set(tagIdsToRemove);
    const previousTagsById = new Map(
      workflows
        .filter((w) => targetSet.has(w.id))
        .map((w) => [w.id, w.tagIds])
    );

    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((wf) => {
        if (!targetSet.has(wf.id)) return wf;
        return {
          ...wf,
          tagIds: wf.tagIds.filter((id) => !removeSet.has(id)),
        };
      }),
    }));

    pushToast({
      variant: "success",
      title: `Removed ${tagIdsToRemove.length} tag${
        tagIdsToRemove.length > 1 ? "s" : ""
      } from selection`,
      description: "Workflows remain intact.",
      actionLabel: "Undo",
      onAction: () => {
        updateWorkspaceState((prev) => ({
          ...prev,
          workflows: prev.workflows.map((wf) =>
            previousTagsById.has(wf.id)
              ? { ...wf, tagIds: previousTagsById.get(wf.id)! }
              : wf
          ),
        }));
        pushToast({
          variant: "info",
          title: "Bulk tag removal undone",
        });
      },
    });
  };

  const handleSaveTagModal = (data: {
    name: string;
    category: TagCategory;
    color: TagColorId;
    description: string;
  }) => {
    if (!tagModalState) return;
    if (tagModalState.mode === "create") {
      const created: Tag = {
        id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: data.name,
        category: data.category,
        color: data.color,
        description: data.description || undefined,
        createdAt: new Date().toISOString(),
      };
      updateWorkspaceState((prev) => ({
        ...prev,
        tags: [...prev.tags, created],
      }));
      setTagModalState(null);
      pushToast({
        variant: "success",
        title: `Tag "${created.name}" created`,
        description: `Available in ${created.category}.`,
      });
    } else {
      const targetId = tagModalState.tag.id;
      updateWorkspaceState((prev) => ({
        ...prev,
        tags: prev.tags.map((t) =>
          t.id === targetId
            ? {
                ...t,
                name: data.name,
                category: data.category,
                color: data.color,
                description: data.description || undefined,
              }
            : t
        ),
      }));
      setTagModalState(null);
      pushToast({
        variant: "success",
        title: `Updated "${data.name}"`,
        description: "Tag updates reflected across all workflows.",
      });
    }
  };

  const handleConfirmMerge = (sourceTagId: string, targetTagId: string) => {
    const sourceTag = tags.find((t) => t.id === sourceTagId);
    const targetTag = tags.find((t) => t.id === targetTagId);
    if (!sourceTag || !targetTag) return;

    updateWorkspaceState((prev) => ({
      tags: prev.tags.filter((t) => t.id !== sourceTagId),
      workflows: prev.workflows.map((wf) => {
        if (!wf.tagIds.includes(sourceTagId)) return wf;
        const filtered = wf.tagIds.filter((id) => id !== sourceTagId);
        if (!filtered.includes(targetTagId)) {
          filtered.push(targetTagId);
        }
        return { ...wf, tagIds: filtered };
      }),
    }));

    setFilters((prev) => ({
      ...prev,
      tagIds: prev.tagIds.map((id) => (id === sourceTagId ? targetTagId : id)),
    }));
    setMergeTarget(null);

    pushToast({
      variant: "success",
      title: `Merged "${sourceTag.name}" into "${targetTag.name}"`,
      description: "All affected workflows were reassigned without duplicates.",
    });
  };

  const handleConfirmDeleteTag = (tagId: string) => {
    const deleted = tags.find((t) => t.id === tagId);
    const affectedCount = usageCounts[tagId] ?? 0;

    updateWorkspaceState((prev) => ({
      tags: prev.tags.filter((t) => t.id !== tagId),
      workflows: prev.workflows.map((wf) =>
        wf.tagIds.includes(tagId)
          ? { ...wf, tagIds: wf.tagIds.filter((id) => id !== tagId) }
          : wf
      ),
    }));
    setFilters((prev) => ({
      ...prev,
      tagIds: prev.tagIds.filter((id) => id !== tagId),
    }));
    setDeleteTarget(null);

    pushToast({
      variant: "success",
      title: `Deleted tag "${deleted?.name ?? ""}"`,
      description:
        affectedCount > 0
          ? `Unassigned from ${affectedCount} workflow${
              affectedCount > 1 ? "s" : ""
            }. All workflows remain safe.`
          : "Tag removed from workspace.",
    });
  };

  const handleCreateWorkflow = (input: {
    name: string;
    workflowType: WorkflowType;
    connectors: ConnectorKey[];
    tagIds: string[];
  }) => {
    const created: Workflow = {
      id: `wf-${Date.now()}`,
      name: input.name,
      workflowType: input.workflowType,
      connectors: input.connectors,
      lastModified: "just now",
      executionsCount: 0,
      lastRunStatus: "idle",
      isActive: false,
      owner: { name: "Shubham Sah", initials: "S", bgColor: "#5CE1E6" },
      tagIds: input.tagIds,
    };
    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: [created, ...prev.workflows],
    }));
    setCreateWorkflowOpen(false);
    setActiveTab("all");
    pushToast({
      variant: "success",
      title: `Created "${created.name}"`,
      description:
        created.tagIds.length > 0
          ? `Organized with ${created.tagIds.length} tag${
              created.tagIds.length > 1 ? "s" : ""
            }.`
          : "Ready to assign tags anytime.",
    });
  };

  const handleDuplicateWorkflow = (workflow: Workflow) => {
    const copy: Workflow = {
      ...workflow,
      id: `wf-${Date.now()}`,
      name: `${workflow.name} (Copy)`,
      lastModified: "just now",
      executionsCount: 0,
      lastRunStatus: "idle",
      isActive: false,
      isProtected: false,
      isSubmitted: false,
    };
    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: [copy, ...prev.workflows],
    }));
    pushToast({
      variant: "success",
      title: `Duplicated "${workflow.name}"`,
      description: "Tags were copied to the new workflow.",
    });
  };

  const handleSubmitAsTemplate = (workflow: Workflow) => {
    const nextSubmitted = !workflow.isSubmitted;
    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((w) =>
        w.id === workflow.id ? { ...w, isSubmitted: nextSubmitted } : w
      ),
    }));
    setSelectedIds((prev) => prev.filter((id) => id !== workflow.id));
    pushToast({
      variant: "success",
      title: nextSubmitted
        ? `Submitted "${workflow.name}" as template`
        : `Moved "${workflow.name}" back to All workflows`,
    });
  };

  const handleDeleteWorkflow = (workflow: Workflow) => {
    const deletedIndex = workflows.findIndex((w) => w.id === workflow.id);
    updateWorkspaceState((prev) => ({
      ...prev,
      workflows: prev.workflows.filter((w) => w.id !== workflow.id),
    }));
    setSelectedIds((prev) => prev.filter((id) => id !== workflow.id));
    setOpenTagPopoverWorkflowId(null);
    pushToast({
      variant: "info",
      title: `Deleted "${workflow.name}"`,
      description: "Tags remain available in Tag Manager.",
      actionLabel: "Undo",
      onAction: () => {
        updateWorkspaceState((prev) => {
          if (prev.workflows.some((w) => w.id === workflow.id)) return prev;
          const next = [...prev.workflows];
          next.splice(
            Math.max(0, Math.min(deletedIndex, next.length)),
            0,
            workflow
          );
          return { ...prev, workflows: next };
        });
      },
    });
  };

  const handleFilterByTagFromManager = (tagId: string) => {
    setActiveTab("all");
    setFilters({
      ...DEFAULT_FILTERS,
      tagIds: [tagId],
    });
  };

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.tagIds.length > 0 ||
    filters.workflowTypes.length > 0 ||
    filters.untaggedOnly;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white">
      {/* Main Content Container */}
      <div className="flex-1 px-4 sm:px-7 pt-5 pb-8 max-w-[1320px] w-full mx-auto space-y-5">
        {/* Page Header matching Screenshot 3 */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <MobileNavTrigger onOpen={onOpenMobileSidebar} />
            <div>
              <h1 className="text-[22px] font-semibold tracking-tight text-[#0F172A] leading-tight">
                Workflows
              </h1>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Explore, integrate and check your integrations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => {
                  const val = e.target.value;
                  if (activeTab === "tags") setActiveTab("all");
                  setFilters((prev) => ({ ...prev, search: val }));
                }}
                placeholder="Search workflows, tags, or apps..."
                aria-label="Search workflows, tags, or apps"
                className="w-full sm:w-[250px] h-9 pl-9 pr-8 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, search: "" }))
                  }
                  aria-label="Clear workflow search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (userRole === "Viewer") {
                  handleRestrictedAttempt(
                    "Viewer role cannot create workflows. Switch to Editor or Admin in the sidebar."
                  );
                  return;
                }
                setCreateWorkflowOpen(true);
              }}
              className="h-9 px-4 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create</span>
            </button>
          </div>
        </header>

        {/* Appse AI Plan Banner matching Screenshot 3 */}
        {!bannerDismissed && (
          <div className="relative rounded-lg border border-[#E4E8F0] bg-[#F8FAFF] px-4 sm:px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-[#0F172A]">
                You might be pausing your automation growth!
              </p>
              <p className="text-[12px] text-[#64748B]">
                Get ready to scale with fast and scalable plans.
              </p>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center">
              <button
                type="button"
                onClick={onUpgradeClick}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#334155] hover:text-[#4C5AFF] cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-[#4C5AFF]" />
                <span>Upgrade</span>
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss upgrade banner"
                className="p-1 rounded text-[#94A3B8] hover:text-[#475569] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Underline Tabs Row matching Screenshot 3 */}
        <div className="border-b border-[#E4E8F0] flex items-center gap-6 overflow-x-auto">
          <TabButton
            active={activeTab === "all"}
            label="All workflows"
            count={allTabWorkflows.length}
            onClick={() => {
              setActiveTab("all");
              setSelectedIds([]);
            }}
          />
          <TabButton
            active={activeTab === "submitted"}
            label="Submitted workflows"
            count={submittedTabWorkflows.length}
            onClick={() => {
              setActiveTab("submitted");
              setSelectedIds([]);
            }}
          />
          <TabButton
            active={activeTab === "tags"}
            label="Manage Tags"
            count={tags.length}
            onClick={() => {
              setActiveTab("tags");
              setSelectedIds([]);
              setOpenTagPopoverWorkflowId(null);
            }}
          />
        </div>

        {/* Active Tab Content */}
        {activeTab === "tags" ? (
          <TagManagerView
            tags={tags}
            workflows={allTabWorkflows}
            usageCounts={usageCounts}
            userRole={userRole}
            onCreateTag={() => setTagModalState({ mode: "create" })}
            onEditTag={(tag) => setTagModalState({ mode: "edit", tag })}
            onQuickColorChange={(tagId, color) => {
              updateWorkspaceState((prev) => ({
                ...prev,
                tags: prev.tags.map((t) =>
                  t.id === tagId ? { ...t, color } : t
                ),
              }));
              const t = tags.find((item) => item.id === tagId);
              pushToast({
                variant: "success",
                title: `Updated "${t?.name ?? "tag"}" color`,
              });
            }}
            onMergeTag={(tag) => setMergeTarget({ source: tag })}
            onDeleteTag={(tag) => setDeleteTarget(tag)}
            onFilterByTagInWorkflows={handleFilterByTagFromManager}
            onRestrictedAttempt={handleRestrictedAttempt}
          />
        ) : (
          <div className="space-y-3">
            {/* Filter & Grouping Toolbar (shown when tab has workflows) */}
            {tabBaseWorkflows.length > 0 && (
              <FilterBar
                tags={tags}
                usageCounts={usageCounts}
                filters={filters}
                totalCount={tabBaseWorkflows.length}
                filteredCount={filteredWorkflows.length}
                visibleAllSelected={visibleAllSelected}
                visibleSomeSelected={visibleSomeSelected}
                selectedCount={selectedWorkflows.length}
                hasVisibleRows={filteredWorkflows.length > 0}
                onToggleSelectAllVisible={handleToggleSelectAllVisible}
                onUpdateFilters={setFilters}
                onClearAllFilters={() => setFilters(DEFAULT_FILTERS)}
                onOpenTagManager={() => {
                  setActiveTab("tags");
                  setSelectedIds([]);
                  setOpenTagPopoverWorkflowId(null);
                }}
              />
            )}

            {/* Bulk Tag Assignment Contextual Toolbar */}
            <BulkActionToolbar
              selectedWorkflows={selectedWorkflows}
              allTags={tags}
              userRole={userRole}
              onBulkAddTags={handleBulkAddTags}
              onBulkRemoveTags={handleBulkRemoveTags}
              onCreateTag={handleCreateStandaloneTag}
              onClearSelection={() => setSelectedIds([])}
            />

            {/* List / Empty States */}
            {tabBaseWorkflows.length === 0 && activeTab === "submitted" ? (
              <div className="rounded-lg border border-dashed border-[#DCE2EC] bg-[#F8FAFC]/50 py-14 px-4 text-center">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E4E8F0] flex items-center justify-center mx-auto mb-3">
                  <Send className="w-4 h-4 text-[#64748B]" />
                </div>
                <p className="text-[14px] font-semibold text-[#0F172A]">
                  No submitted workflows yet
                </p>
                <p className="text-[12.5px] text-[#64748B] mt-1 max-w-md mx-auto">
                  Open the three-dot menu on any workflow in All workflows and
                  select &ldquo;Submit as template&rdquo; to share it here.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("all")}
                  className="mt-4 h-8 px-3.5 rounded-md border border-[#DCE2EC] bg-white text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Browse All workflows
                </button>
              </div>
            ) : tabBaseWorkflows.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#DCE2EC] bg-[#F8FAFC]/50 py-14 px-4 text-center">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E4E8F0] flex items-center justify-center mx-auto mb-3">
                  <Plus className="w-4 h-4 text-[#4C5AFF]" />
                </div>
                <p className="text-[14px] font-semibold text-[#0F172A]">
                  No workflows yet
                </p>
                <p className="text-[12.5px] text-[#64748B] mt-1 max-w-md mx-auto">
                  Create your first workflow and organize it with Department and
                  Process tags.
                </p>
                {userRole !== "Viewer" && (
                  <button
                    type="button"
                    onClick={() => setCreateWorkflowOpen(true)}
                    className="mt-4 h-8 px-3.5 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create workflow
                  </button>
                )}
              </div>
            ) : filteredWorkflows.length === 0 ? (
              /* Empty Search / Filter Results State */
              <div className="rounded-lg border border-dashed border-[#DCE2EC] bg-[#F8FAFC]/50 py-14 px-4 text-center">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E4E8F0] flex items-center justify-center mx-auto mb-3">
                  <Search className="w-4 h-4 text-[#64748B]" />
                </div>
                <p className="text-[14px] font-semibold text-[#0F172A]">
                  No workflows match your{" "}
                  {hasActiveFilters ? "current filters" : "view"}
                </p>
                <p className="text-[12.5px] text-[#64748B] mt-1 max-w-md mx-auto">
                  {filters.matchMode === "all" && filters.tagIds.length > 1
                    ? "Your filter is set to Every tag (Strict AND). Try removing a filter or switching to All groups (AND) or Any tag (OR)."
                    : "Adjust your search term or clear active Department, Process, and Type filters to see all workflows."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="mt-4 h-8 px-3.5 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[12.5px] font-medium cursor-pointer"
                  >
                    Reset search &amp; filters
                  </button>
                )}
              </div>
            ) : filters.groupBy === "none" ? (
              <div className="space-y-2.5">
                {filteredWorkflows.map((wf) => {
                  const popoverKey = `flat:${wf.id}`;
                  return (
                    <WorkflowRow
                      key={wf.id}
                      workflow={wf}
                      allTags={tags}
                      usageCounts={usageCounts}
                      selected={selectedSet.has(wf.id)}
                      userRole={userRole}
                      isTagPopoverOpen={openTagPopoverWorkflowId === popoverKey}
                      onTagPopoverChange={(open) =>
                        setOpenTagPopoverWorkflowId(open ? popoverKey : null)
                      }
                      onToggleSelect={handleToggleSelectRow}
                      onToggleActive={handleToggleActive}
                      onToggleTag={handleToggleWorkflowTag}
                      onCreateAndAssignTag={handleCreateAndAssignTag}
                      onOpenTagManager={() => setActiveTab("tags")}
                      onViewExecutions={setPreviewWorkflow}
                      onDuplicateWorkflow={handleDuplicateWorkflow}
                      onSubmitAsTemplate={handleSubmitAsTemplate}
                      onDeleteWorkflow={handleDeleteWorkflow}
                      onRestrictedAttempt={handleRestrictedAttempt}
                    />
                  );
                })}
              </div>
            ) : (
              /* Grouped View by Department or Process */
              <div className="space-y-4">
                {groupedWorkflows.map((group) => {
                  const isCollapsed = Boolean(collapsedGroups[group.key]);
                  return (
                    <section
                      key={group.key}
                      className="rounded-lg border border-[#E4E8F0] bg-[#F8FAFC]/60"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedGroups((prev) => ({
                            ...prev,
                            [group.key]: !prev[group.key],
                          }))
                        }
                        className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#F1F5F9]/60 rounded-t-xl transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {isCollapsed ? (
                            <ChevronRight className="w-4 h-4 text-[#64748B]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#64748B]" />
                          )}
                          {group.tag ? (
                            <TagBadge tag={group.tag} size="sm" />
                          ) : (
                            <span className="text-[13px] font-semibold text-[#475569]">
                              {group.label}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#E4E8F0] text-[11px] font-medium text-[#64748B] tabular-nums">
                            {group.workflows.length}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-[#64748B]">
                          {isCollapsed ? "Show" : "Collapse"}
                        </span>
                      </button>

                      {!isCollapsed && (
                        <div className="px-3 pb-3 pt-1 space-y-2.5">
                          {group.workflows.map((wf) => {
                            const popoverKey = `${group.key}:${wf.id}`;
                            return (
                              <WorkflowRow
                                key={popoverKey}
                                workflow={wf}
                                allTags={tags}
                                usageCounts={usageCounts}
                                selected={selectedSet.has(wf.id)}
                                userRole={userRole}
                                isTagPopoverOpen={
                                  openTagPopoverWorkflowId === popoverKey
                                }
                                onTagPopoverChange={(open) =>
                                  setOpenTagPopoverWorkflowId(
                                    open ? popoverKey : null
                                  )
                                }
                                onToggleSelect={handleToggleSelectRow}
                                onToggleActive={handleToggleActive}
                                onToggleTag={handleToggleWorkflowTag}
                                onCreateAndAssignTag={handleCreateAndAssignTag}
                                onOpenTagManager={() => setActiveTab("tags")}
                                onViewExecutions={setPreviewWorkflow}
                                onDuplicateWorkflow={handleDuplicateWorkflow}
                                onSubmitAsTemplate={handleSubmitAsTemplate}
                                onDeleteWorkflow={handleDeleteWorkflow}
                                onRestrictedAttempt={handleRestrictedAttempt}
                              />
                            );
                          })}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Powered by APPSCONNECT Footer matching Screenshots */}
      <footer className="border-t border-[#E4E8F0] px-4 sm:px-7 py-3 bg-white">
        <div className="max-w-[1320px] mx-auto flex items-center justify-end gap-1.5 text-[11px] text-[#64748B]">
          <span>Powered by</span>
          <AppsConnectMark className="w-4 h-4" />
          <span className="font-semibold tracking-wide text-[#334155]">
            APPSCONNECT
          </span>
        </div>
      </footer>

      {/* Modals */}
      {tagModalState && (
        <TagEditorModal
          mode={tagModalState.mode}
          initialTag={
            tagModalState.mode === "edit" ? tagModalState.tag : undefined
          }
          allTags={tags}
          onSave={handleSaveTagModal}
          onSwitchToMerge={(source, target) => {
            setTagModalState(null);
            setMergeTarget({ source, initialTargetId: target.id });
          }}
          onClose={() => setTagModalState(null)}
        />
      )}

      {mergeTarget && (
        <MergeTagModal
          sourceTag={mergeTarget.source}
          initialTargetTagId={mergeTarget.initialTargetId}
          allTags={tags}
          workflows={allTabWorkflows}
          onConfirmMerge={handleConfirmMerge}
          onClose={() => setMergeTarget(null)}
        />
      )}

      {deleteTarget && (
        <DeleteTagModal
          tag={deleteTarget}
          affectedWorkflows={allTabWorkflows.filter((w) =>
            w.tagIds.includes(deleteTarget.id)
          )}
          onConfirmDelete={handleConfirmDeleteTag}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {createWorkflowOpen && (
        <CreateWorkflowModal
          allTags={tags}
          onCreate={handleCreateWorkflow}
          onClose={() => setCreateWorkflowOpen(false)}
        />
      )}

      {previewWorkflow && (
        <WorkflowPreviewModal
          workflow={
            workflows.find((w) => w.id === previewWorkflow.id) ?? previewWorkflow
          }
          allTags={tags}
          onClose={() => setPreviewWorkflow(null)}
        />
      )}

      {/* Toast Feedback Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-[calc(var(--switcher-h)+12px)] left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-[440px] max-w-[calc(100vw-2rem)]"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`rounded border px-3.5 py-2.5 shadow-[0_4px_12px_rgba(15,23,42,0.06)] flex items-start gap-2.5 ${
                toast.variant === "warning"
                  ? "border-[#FFDA6A] bg-[#FFFCF2]"
                  : toast.variant === "error"
                  ? "border-[#F1AEB5] bg-[#FBECEC]"
                  : toast.variant === "success"
                  ? "border-[#7ECA8F] bg-[#EAF7ED]"
                  : "border-[#99CAFF] bg-[#F2F8FF]"
              }`}
            >
              {toast.variant === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              ) : toast.variant === "warning" ? (
                <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-[#4C5AFF] shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[12.5px] font-semibold text-[#0F172A]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[11.5px] text-[#64748B] mt-0.5">
                    {toast.description}
                  </p>
                )}
              </div>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismissToast(toast.id);
                  }}
                  className="text-[12px] font-semibold text-[#4C5AFF] hover:underline shrink-0 cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#94A3B8] hover:text-[#475569] shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  label,
  count,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative pb-2.5 text-[13.5px] font-medium inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
        active
          ? "text-[#4C5AFF]"
          : "text-[#475569] hover:text-[#0F172A]"
      }`}
    >
      {icon}
      <span>{label}</span>
      <span
        className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
          active
            ? "bg-[#4C5AFF] text-white"
            : "bg-[#F1F5F9] text-[#475569]"
        }`}
      >
        {count}
      </span>
      {active && (
        <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#4C5AFF] rounded-full" />
      )}
    </button>
  );
}
