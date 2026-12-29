"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Copy,
  ExternalLink,
  Lock,
  MoreVertical,
  Send,
  Tags,
  Trash2,
} from "lucide-react";
import { ConnectorIcon } from "@/components/AppIcons";
import { Avatar } from "@/components/Avatar";
import { WorkflowTagCell } from "@/components/WorkflowTagCell";
import type {
  Tag,
  TagCategory,
  TagColorId,
  UserRole,
  Workflow,
} from "@/types/workflow";

interface WorkflowRowProps {
  workflow: Workflow;
  allTags: Tag[];
  usageCounts: Record<string, number>;
  selected: boolean;
  userRole: UserRole;
  isTagPopoverOpen: boolean;
  onTagPopoverChange: (open: boolean) => void;
  onToggleSelect: (id: string) => void;
  onToggleActive: (id: string) => void;
  onToggleTag: (workflowId: string, tagId: string) => void;
  onCreateAndAssignTag: (
    workflowId: string,
    input: { name: string; category: TagCategory; color: TagColorId }
  ) => Tag | null;
  onOpenTagManager: () => void;
  onViewExecutions: (workflow: Workflow) => void;
  onDuplicateWorkflow: (workflow: Workflow) => void;
  onSubmitAsTemplate: (workflow: Workflow) => void;
  onDeleteWorkflow: (workflow: Workflow) => void;
  onRestrictedAttempt: (reason: string) => void;
}

export function WorkflowRow({
  workflow,
  allTags,
  usageCounts,
  selected,
  userRole,
  isTagPopoverOpen,
  onTagPopoverChange,
  onToggleSelect,
  onToggleActive,
  onToggleTag,
  onCreateAndAssignTag,
  onOpenTagManager,
  onViewExecutions,
  onDuplicateWorkflow,
  onSubmitAsTemplate,
  onDeleteWorkflow,
  onRestrictedAttempt,
}: WorkflowRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const isReadOnly =
    userRole === "Viewer" ||
    (userRole === "Editor" && Boolean(workflow.isProtected));

  const restrictionMessage =
    userRole === "Viewer"
      ? "Viewer role is read-only. Switch to Editor or Admin in the sidebar account menu to modify tags."
      : `"${workflow.name}" is protected. Only workspace Admins can modify its tags or status.`;

  return (
    <div
      className={`group rounded-lg border px-4 py-3 transition-colors ${
        isTagPopoverOpen || menuOpen ? "relative z-30" : "relative"
      } ${
        selected
          ? "border-[#A5B4FC] bg-[#F8FAFF]"
          : "border-[#E4E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#FAFBFD]"
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Left: Checkbox, Connectors, Title, Metadata, Tags */}
        <div className="flex items-start lg:items-center gap-3 min-w-0 flex-1">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggleSelect(workflow.id)}
            aria-label={`Select ${workflow.name}`}
            className="mt-2 lg:mt-0 w-4 h-4 rounded-[4px] border-[#CBD5E1] accent-[#4C5AFF] shrink-0 cursor-pointer"
          />

          {/* Connector icons cluster matching Appse AI screenshot */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 w-[108px]">
            {workflow.connectors.slice(0, 3).map((conn, idx) => (
              <ConnectorIcon key={`${workflow.id}-c-${idx}`} connector={conn} />
            ))}
          </div>

          <div className="min-w-0 flex-1 xl:flex xl:items-center xl:gap-5">
            <div className="min-w-0 xl:w-[270px] xl:shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => onViewExecutions(workflow)}
                  className="text-[14px] font-medium text-[#0F172A] hover:text-[#4C5AFF] transition-colors truncate text-left cursor-pointer"
                >
                  {workflow.name}
                </button>

                {workflow.isProtected && (
                  <Lock
                    className="w-3.5 h-3.5 text-[#94A3B8] shrink-0"
                    aria-label="Protected workflow — Admin permission required"
                  />
                )}
              </div>

              <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 mt-0.5 text-[12px] text-[#64748B]">
                <span>{workflow.workflowType}</span>
                <span aria-hidden="true">·</span>
                <span>Last modified {workflow.lastModified}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {workflow.executionsCount.toLocaleString()} runs
                </span>
              </div>
            </div>

            {/* Inline Department & Process Tags */}
            <div className="mt-2 xl:mt-0 xl:flex-1 min-w-0">
              <WorkflowTagCell
                workflowId={workflow.id}
                workflowName={workflow.name}
                tagIds={workflow.tagIds}
                allTags={allTags}
                usageCounts={usageCounts}
                readOnly={isReadOnly}
                isProtected={workflow.isProtected}
                isOpen={isTagPopoverOpen}
                onOpenChange={onTagPopoverChange}
                onToggleTag={(tagId) => onToggleTag(workflow.id, tagId)}
                onCreateAndAssignTag={(input) =>
                  onCreateAndAssignTag(workflow.id, input)
                }
                onOpenTagManager={onOpenTagManager}
                onRestrictedAttempt={() =>
                  onRestrictedAttempt(restrictionMessage)
                }
              />
            </div>
          </div>
        </div>

        {/* Right: Avatar, View executions, Status toggle, Overflow Menu */}
        <div className="flex items-center justify-end gap-2.5 shrink-0 pl-7 lg:pl-0">
          <Avatar name={workflow.owner.name} />

          <button
            type="button"
            onClick={() => onViewExecutions(workflow)}
            className="h-8 px-3 rounded-md border border-[#DCE2EC] bg-white hover:bg-[#F8FAFC] hover:border-[#CBD5E1] text-[12.5px] font-medium text-[#1E293B] transition-colors whitespace-nowrap cursor-pointer"
          >
            View executions
          </button>

          {/* Active/Inactive Switch matching Screenshot 3 */}
          <button
            type="button"
            role="switch"
            aria-checked={workflow.isActive}
            aria-label={`Toggle ${workflow.name} active status`}
            onClick={() => {
              if (isReadOnly) {
                onRestrictedAttempt(restrictionMessage);
                return;
              }
              onToggleActive(workflow.id);
            }}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
              isReadOnly ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
            } ${workflow.isActive ? "bg-[#4C5AFF]" : "bg-[#E2E8F0]"}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white  transition-transform ${
                workflow.isActive ? "translate-x-[18px]" : "translate-x-[2px]"
              }`}
            />
          </button>

          {/* Overflow Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={`More actions for ${workflow.name}`}
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 z-40 w-[205px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (isReadOnly) {
                      onRestrictedAttempt(restrictionMessage);
                      return;
                    }
                    onTagPopoverChange(true);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[12.5px] text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Tags className="w-3.5 h-3.5 text-[#4C5AFF]" />
                    Edit tags
                  </span>
                  {isReadOnly && <Lock className="w-3 h-3 text-[#94A3B8]" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onViewExecutions(workflow);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[12.5px] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#64748B]" />
                  Open preview
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (userRole === "Viewer") {
                      onRestrictedAttempt(restrictionMessage);
                      return;
                    }
                    onDuplicateWorkflow(workflow);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[12.5px] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                    Duplicate workflow
                  </span>
                  {userRole === "Viewer" && (
                    <Lock className="w-3 h-3 text-[#94A3B8]" />
                  )}
                </button>

                <div className="my-1 border-t border-[#F1F5F9]" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (isReadOnly) {
                      onRestrictedAttempt(restrictionMessage);
                      return;
                    }
                    onSubmitAsTemplate(workflow);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[12.5px] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Send className="w-3.5 h-3.5 text-[#64748B]" />
                    {workflow.isSubmitted
                      ? "Move to All workflows"
                      : "Submit as template"}
                  </span>
                  {isReadOnly && <Lock className="w-3 h-3 text-[#94A3B8]" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (isReadOnly) {
                      onRestrictedAttempt(restrictionMessage);
                      return;
                    }
                    onDeleteWorkflow(workflow);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[12.5px] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete workflow
                  </span>
                  {isReadOnly && <Lock className="w-3 h-3 text-[#94A3B8]" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
