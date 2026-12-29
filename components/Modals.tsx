"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  GitBranch,
  GitMerge,
  Info,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { ConnectorIcon } from "@/components/AppIcons";
import { TagBadge } from "@/components/TagBadge";
import { TAG_COLOR_LIST, TAG_COLORS } from "@/data/seed";
import {
  CONNECTOR_LABELS,
  findExactDuplicateTag,
  findSimilarTag,
} from "@/lib/tag-utils";
import type {
  ConnectorKey,
  Tag,
  TagCategory,
  TagColorId,
  Workflow,
  WorkflowType,
} from "@/types/workflow";

function ModalFrame({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-[460px]",
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] overflow-hidden`}
      >
        <div className="px-5 py-4 border-b border-[#E4E8F0] flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#0F172A]">{title}</h2>
            {subtitle && (
              <p className="text-[12.5px] text-[#64748B] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Create / Edit Tag Modal                                                 */
/* -------------------------------------------------------------------------- */

export function TagEditorModal({
  mode,
  initialTag,
  allTags,
  onSave,
  onSwitchToMerge,
  onClose,
}: {
  mode: "create" | "edit";
  initialTag?: Tag | null;
  allTags: Tag[];
  onSave: (data: {
    name: string;
    category: TagCategory;
    color: TagColorId;
    description: string;
  }) => void;
  onSwitchToMerge?: (sourceTag: Tag, targetTag: Tag) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialTag?.name ?? "");
  const [category, setCategory] = useState<TagCategory>(
    initialTag?.category ?? "Department"
  );
  const [color, setColor] = useState<TagColorId>(initialTag?.color ?? "blue");
  const [description, setDescription] = useState(
    initialTag?.description ?? ""
  );
  const [submitting, setSubmitting] = useState(false);

  const exactDuplicate = useMemo(
    () => findExactDuplicateTag(name, allTags, initialTag?.id),
    [name, allTags, initialTag?.id]
  );

  const similarTag = useMemo(
    () => findSimilarTag(name, allTags, initialTag?.id),
    [name, allTags, initialTag?.id]
  );

  const previewTag: Tag = {
    id: initialTag?.id ?? "preview",
    name: name.trim() || "Tag preview",
    category,
    color,
    createdAt: "",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || exactDuplicate || submitting) return;
    setSubmitting(true);
    setTimeout(() => {
      onSave({
        name: name.trim(),
        category,
        color,
        description: description.trim(),
      });
    }, 120);
  };

  return (
    <ModalFrame
      title={mode === "create" ? "Create Tag" : `Edit "${initialTag?.name}"`}
      subtitle={
        mode === "create"
          ? "Add a structured Department or Process tag for your workspace."
          : "Changes apply immediately across all workflows using this tag."
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="p-5 space-y-4">
          {/* Live Preview */}
          <div className="px-3 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#E4E8F0] flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#64748B]">
              Badge preview
            </span>
            <TagBadge tag={previewTag} size="sm" />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1">
              Tag name
            </label>
            <input
              type="text"
              autoFocus
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Order-to-Cash, Procurement"
              className="w-full h-9 px-3 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15"
            />
          </div>

          {/* Duplicate Tag Warning */}
          {exactDuplicate && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[12px] text-[#991B1B] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Duplicate tag name detected</p>
                <p className="mt-0.5 text-[#B91C1C]">
                  A tag named &ldquo;{exactDuplicate.name}&rdquo; already exists
                  in {exactDuplicate.category}.
                </p>
                {mode === "edit" && initialTag && onSwitchToMerge && (
                  <button
                    type="button"
                    onClick={() => onSwitchToMerge(initialTag, exactDuplicate)}
                    className="mt-1.5 font-semibold underline text-[#991B1B] cursor-pointer"
                  >
                    Merge &ldquo;{initialTag.name}&rdquo; into &ldquo;
                    {exactDuplicate.name}&rdquo; instead
                  </button>
                )}
              </div>
            </div>
          )}

          {!exactDuplicate && similarTag && (
            <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[12px] text-[#92400E] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Similar tag already exists</p>
                <p className="mt-0.5">
                  &ldquo;{similarTag.name}&rdquo; ({similarTag.category}) may
                  overlap with &ldquo;{name.trim()}&rdquo;. Consider reusing or
                  merging to keep tags clean.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["Department", "Process"] as TagCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-9 px-3 rounded-md border text-[12.5px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    category === cat
                      ? "bg-[#EEF2FF] border-[#4C5AFF] text-[#4C5AFF]"
                      : "bg-white border-[#DCE2EC] text-[#475569] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {cat === "Department" ? (
                    <Building2 className="w-4 h-4" />
                  ) : (
                    <GitBranch className="w-4 h-4" />
                  )}
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-2">
              Color
            </label>
            <div className="grid grid-cols-4 gap-2">
              {TAG_COLOR_LIST.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c.id)}
                  className={`h-8 px-2 rounded-md border flex items-center gap-2 text-[12px] transition-colors cursor-pointer ${
                    color === c.id
                      ? "border-[#4C5AFF] bg-[#F5F7FF] font-medium text-[#0F172A]"
                      : "border-[#E4E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569]"
                  }`}
                >
                  <span
                    style={{ backgroundColor: c.swatch }}
                    className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0"
                  >
                    {color === c.id && (
                      <Check className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                    )}
                  </span>
                  <span className="truncate">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1">
              Description <span className="text-[#94A3B8]">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={100}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="When should builders use this tag?"
              className="w-full h-9 px-3 text-[12.5px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF]"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-md border border-[#DCE2EC] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || Boolean(exactDuplicate) || submitting}
            className="h-9 px-4 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] disabled:opacity-45 disabled:pointer-events-none text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {submitting
              ? "Saving..."
              : mode === "create"
              ? "Create Tag"
              : "Save Changes"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Merge Duplicate Tags Modal                                              */
/* -------------------------------------------------------------------------- */

export function MergeTagModal({
  sourceTag,
  initialTargetTagId,
  allTags,
  workflows,
  onConfirmMerge,
  onClose,
}: {
  sourceTag: Tag;
  initialTargetTagId?: string;
  allTags: Tag[];
  workflows: Workflow[];
  onConfirmMerge: (sourceTagId: string, targetTagId: string) => void;
  onClose: () => void;
}) {
  const candidateTargets = useMemo(
    () =>
      allTags
        .filter((t) => t.id !== sourceTag.id)
        .sort((a, b) => {
          if (a.category === b.category) return a.name.localeCompare(b.name);
          return a.category === sourceTag.category ? -1 : 1;
        }),
    [allTags, sourceTag]
  );

  const defaultTarget = useMemo(() => {
    if (initialTargetTagId) return initialTargetTagId;
    // Smart suggestion if merging O2C -> Order-to-Cash
    const similar = findSimilarTag(sourceTag.name, candidateTargets);
    if (similar) return similar.id;
    return candidateTargets[0]?.id ?? "";
  }, [initialTargetTagId, sourceTag.name, candidateTargets]);

  const [targetId, setTargetId] = useState(defaultTarget);
  const [merging, setMerging] = useState(false);
  const targetTag = candidateTargets.find((t) => t.id === targetId);

  const affectedWorkflows = useMemo(
    () => workflows.filter((wf) => wf.tagIds.includes(sourceTag.id)),
    [workflows, sourceTag.id]
  );

  const alreadyHasTargetCount = useMemo(
    () =>
      targetId
        ? affectedWorkflows.filter((wf) => wf.tagIds.includes(targetId)).length
        : 0,
    [affectedWorkflows, targetId]
  );

  return (
    <ModalFrame
      title="Merge Duplicate Tag"
      subtitle="Consolidate workflows under one canonical tag without losing associations."
      onClose={onClose}
    >
      <div className="p-5 space-y-4">
        <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E4E8F0] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#64748B] mb-1">
              Source tag (will be removed)
            </p>
            <TagBadge tag={sourceTag} size="sm" />
          </div>
          <ArrowRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
          <div className="min-w-0 text-right">
            <p className="text-[11px] font-medium text-[#64748B] mb-1">
              Target tag (kept)
            </p>
            {targetTag ? (
              <TagBadge tag={targetTag} size="sm" />
            ) : (
              <span className="text-[12px] text-[#94A3B8]">Select target</span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#334155] mb-1">
            Merge into existing tag
          </label>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="w-full h-9 px-3 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF]"
          >
            {candidateTargets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.category})
              </option>
            ))}
          </select>
        </div>

        <div className="p-3 rounded-lg bg-[#EEF2FF]/60 border border-[#C7D2FE] text-[12px] text-[#1E1B4B] space-y-1">
          <p className="font-semibold flex items-center gap-1.5">
            <GitMerge className="w-3.5 h-3.5 text-[#4C5AFF]" />
            Merge summary
          </p>
          <p className="text-[#3730A3]">
            <strong>{affectedWorkflows.length}</strong> workflow
            {affectedWorkflows.length === 1 ? "" : "s"} currently using &ldquo;
            {sourceTag.name}&rdquo; will be reassigned to &ldquo;
            {targetTag?.name ?? ""}&rdquo;.
            {alreadyHasTargetCount > 0 &&
              ` (${alreadyHasTargetCount} already have "${targetTag?.name}" and will be deduplicated cleanly.)`}
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-9 px-3.5 rounded-md border border-[#DCE2EC] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!targetTag || merging}
          onClick={() => {
            if (!targetTag || merging) return;
            setMerging(true);
            setTimeout(() => onConfirmMerge(sourceTag.id, targetTag.id), 140);
          }}
          className="h-9 px-4 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] disabled:opacity-45 text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          {merging && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {merging ? "Merging..." : "Merge Tags"}
        </button>
      </div>
    </ModalFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Delete Tag Confirmation Modal                                           */
/* -------------------------------------------------------------------------- */

export function DeleteTagModal({
  tag,
  affectedWorkflows,
  onConfirmDelete,
  onClose,
}: {
  tag: Tag;
  affectedWorkflows: Workflow[];
  onConfirmDelete: (tagId: string) => void;
  onClose: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const count = affectedWorkflows.length;

  return (
    <ModalFrame
      title={`Delete "${tag.name}" tag?`}
      subtitle="This action removes the tag from your workspace taxonomy."
      onClose={onClose}
      maxWidth="max-w-[500px]"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#E4E8F0]">
          <TagBadge tag={tag} size="sm" />
          <span className="text-[12px] text-[#64748B] tabular-nums">
            Used in <strong className="text-[#0F172A]">{count}</strong> workflow
            {count === 1 ? "" : "s"}
          </span>
        </div>

        {count > 0 && (
          <div className="space-y-1.5">
            <p className="text-[12px] font-medium text-[#334155]">
              Affected workflows ({count}):
            </p>
            <ul className="max-h-[120px] overflow-y-auto rounded-lg border border-[#E2E8F0] divide-y divide-[#F1F5F9]">
              {affectedWorkflows.map((wf) => (
                <li
                  key={wf.id}
                  className="px-3 py-2 text-[12.5px] text-[#0F172A] flex items-center justify-between gap-2"
                >
                  <span className="truncate font-medium">{wf.name}</span>
                  <span className="text-[11px] text-[#64748B] shrink-0">
                    {wf.workflowType}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[12px] text-[#065F46] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
          <p>
            <strong>Workflows will NOT be deleted.</strong> Deleting this tag
            only detaches it from{" "}
            {count === 0
              ? "your tag list"
              : `these ${count} workflow${count === 1 ? "" : "s"}`}
            — they will continue running normally.
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-9 px-3.5 rounded-md border border-[#D1D5DB] bg-white hover:bg-[#F1F5F9] text-[13px] font-medium text-[#0F172A] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => {
            setDeleting(true);
            setTimeout(() => onConfirmDelete(tag.id), 140);
          }}
          className="h-9 px-4 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          {deleting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Trash2 className="w-3.5 h-3.5" />
          )}
          {deleting ? "Deleting..." : "Delete Tag"}
        </button>
      </div>
    </ModalFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Create Workflow Modal                                                   */
/* -------------------------------------------------------------------------- */

const CONNECTOR_PAIRS: { label: string; connectors: ConnectorKey[] }[] = [
  { label: "Shopify → SAP Business One", connectors: ["shopify", "sap_b1"] },
  { label: "Salesforce → SAP B1 → Teams", connectors: ["salesforce", "sap_b1", "teams"] },
  { label: "Stripe → NetSuite", connectors: ["stripe", "netsuite"] },
  { label: "Workday → Microsoft Teams", connectors: ["workday", "teams"] },
  { label: "SAP S/4HANA → NetSuite", connectors: ["s4hana", "netsuite"] },
];

export function CreateWorkflowModal({
  allTags,
  onCreate,
  onClose,
}: {
  allTags: Tag[];
  onCreate: (input: {
    name: string;
    workflowType: WorkflowType;
    connectors: ConnectorKey[];
    tagIds: string[];
  }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [workflowType, setWorkflowType] = useState<WorkflowType>("Sync");
  const [pairIndex, setPairIndex] = useState(0);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleTag = (id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    setTimeout(() => {
      onCreate({
        name: name.trim(),
        workflowType,
        connectors: CONNECTOR_PAIRS[pairIndex].connectors,
        tagIds: selectedTagIds,
      });
    }, 120);
  };

  return (
    <ModalFrame
      title="Create Workflow"
      subtitle="Set up a new integration workflow and organize it with tags immediately."
      onClose={onClose}
      maxWidth="max-w-[500px]"
    >
      <form onSubmit={handleSubmit}>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1">
              Workflow name
            </label>
            <input
              type="text"
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vendor Refund Approval"
              className="w-full h-9 px-3 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#334155] mb-1">
                Workflow type
              </label>
              <select
                value={workflowType}
                onChange={(e) =>
                  setWorkflowType(e.target.value as WorkflowType)
                }
                className="w-full h-9 px-3 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF]"
              >
                <option value="Sync">Sync</option>
                <option value="Approval">Approval</option>
                <option value="Alert">Alert</option>
                <option value="Automation">Automation</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155] mb-1">
                Connected apps
              </label>
              <select
                value={pairIndex}
                onChange={(e) => setPairIndex(Number(e.target.value))}
                className="w-full h-9 px-3 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] focus:outline-none focus:border-[#4C5AFF]"
              >
                {CONNECTOR_PAIRS.map((p, i) => (
                  <option key={p.label} value={i}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Assign Department &amp; Process tags
            </label>
            <div className="max-h-[160px] overflow-y-auto rounded-lg border border-[#E4E8F0] p-2.5 space-y-2.5 bg-[#F8FAFC]">
              {(["Department", "Process"] as TagCategory[]).map((cat) => {
                const catTags = allTags.filter((t) => t.category === cat);
                return (
                  <div key={cat}>
                    <p className="text-[10.5px] font-semibold text-[#64748B] mb-1.5">
                      {cat}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {catTags.map((tag) => {
                        const active = selectedTagIds.includes(tag.id);
                        const palette = TAG_COLORS[tag.color];
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => toggleTag(tag.id)}
                            style={
                              active
                                ? {
                                    backgroundColor: palette.bg,
                                    borderColor: palette.dot,
                                    color: palette.text,
                                  }
                                : undefined
                            }
                            className={`inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11.5px] font-medium transition-colors cursor-pointer ${
                              active
                                ? "ring-1 ring-[#4C5AFF]/25"
                                : "bg-white border-[#DCE2EC] text-[#475569] hover:bg-[#F1F5F9]"
                            }`}
                          >
                            <span
                              style={{ backgroundColor: palette.dot }}
                              className="w-1.5 h-1.5 rounded-full"
                            />
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#E4E8F0] bg-[#F8FAFC] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-md border border-[#DCE2EC] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || submitting}
            className="h-9 px-4 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] disabled:opacity-45 text-white text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {submitting ? "Creating..." : "Create Workflow"}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Workflow Executions / Canvas Preview Modal                              */
/* -------------------------------------------------------------------------- */

export function WorkflowPreviewModal({
  workflow,
  allTags,
  onClose,
}: {
  workflow: Workflow;
  allTags: Tag[];
  onClose: () => void;
}) {
  const tagMap = new Map(allTags.map((t) => [t.id, t]));
  const assignedTags = workflow.tagIds
    .map((id) => tagMap.get(id))
    .filter((t): t is Tag => Boolean(t));

  return (
    <ModalFrame
      title={workflow.name}
      subtitle={`${workflow.workflowType} · Last modified ${workflow.lastModified} · Owner: ${workflow.owner.name}`}
      onClose={onClose}
      maxWidth="max-w-[560px]"
    >
      <div className="p-5 space-y-4">
        {/* Assigned Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {assignedTags.length === 0 ? (
            <span className="text-[12px] text-[#64748B]">
              No tags assigned to this workflow yet.
            </span>
          ) : (
            assignedTags.map((t) => (
              <TagBadge key={t.id} tag={t} showCategoryPrefix />
            ))
          )}
        </div>

        {/* Mini Appse AI Node Canvas matching Screenshot 5 */}
        <div
          className="rounded-lg border border-[#E4E8F0] p-5 flex items-center justify-center gap-3 overflow-x-auto"
          style={{
            backgroundColor: "#F5F7FA",
            backgroundImage:
              "radial-gradient(#CBD5E1 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        >
          {workflow.connectors.map((conn, idx) => (
            <React.Fragment key={`${conn}-${idx}`}>
              <div className="bg-white rounded-lg border border-[#DCE2EC] px-3 py-2.5 min-w-[130px]">
                <p className="text-[10px] font-medium text-[#64748B] mb-1.5">
                  {idx === 0 ? "Trigger" : "App Node"}
                </p>
                <div className="flex items-center gap-2">
                  <ConnectorIcon connector={conn} size="sm" />
                  <span className="text-[12px] font-semibold text-[#0F172A] truncate">
                    {CONNECTOR_LABELS[conn]}
                  </span>
                </div>
              </div>
              {idx < workflow.connectors.length - 1 && (
                <ArrowRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Recent Executions */}
        <div>
          <p className="text-[12px] font-semibold text-[#0F172A] mb-2">
            Recent Executions ({workflow.executionsCount.toLocaleString()} total)
          </p>
          {workflow.executionsCount === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-[#DCE2EC] text-center text-[12px] text-[#64748B]">
              No executions recorded yet. Toggle this workflow Active to begin
              processing events.
            </div>
          ) : (
            <div className="rounded-lg border border-[#E4E8F0] divide-y divide-[#F1F5F9]">
              {[
                { id: `#${workflow.executionsCount}`, ago: "12 mins ago", duration: "420ms" },
                { id: `#${workflow.executionsCount - 1}`, ago: "1 hour ago", duration: "385ms" },
                { id: `#${workflow.executionsCount - 2}`, ago: "3 hours ago", duration: "510ms" },
              ].map((run) => (
                <div
                  key={run.id}
                  className="px-3 py-2 flex items-center justify-between text-[12px]"
                >
                  <span className="flex items-center gap-2 font-medium text-[#0F172A]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                    <span className="tabular-nums">{run.id}</span>
                  </span>
                  <span className="text-[#64748B]">
                    {run.ago} · {run.duration}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 py-3 border-t border-[#E4E8F0] bg-[#F8FAFC] flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="h-8 px-3.5 rounded-md border border-[#DCE2EC] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
        >
          Close
        </button>
      </div>
    </ModalFrame>
  );
}
