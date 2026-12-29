"use client";

import { useState } from "react";
import { DeleteTagModal } from "@/components/Modals";
import { TagBadge } from "@/components/TagBadge";
import { WorkflowRow } from "@/components/WorkflowRow";
import { INITIAL_TAGS, INITIAL_WORKFLOWS } from "@/data/seed";
import { getTagUsageCounts } from "@/lib/tag-utils";
import type { Workflow } from "@/types/workflow";

const DEMO_IDS = ["wf-invoice-sync", "wf-erp-master", "wf-2-untagged"];
const usage = getTagUsageCounts(INITIAL_WORKFLOWS);
const noop = () => {};

/** Real workflow rows with their own state, so nothing here changes the prototype's data. */
export function RowExamples() {
  const [rows, setRows] = useState(() => INITIAL_WORKFLOWS.filter((w) => DEMO_IDS.includes(w.id)));
  const [selected, setSelected] = useState<string[]>(["wf-erp-master"]);
  const [openId, setOpenId] = useState<string | null>(null);
  const update = (id: string, change: (w: Workflow) => Partial<Workflow>) =>
    setRows((all) => all.map((w) => (w.id === id ? { ...w, ...change(w) } : w)));

  return (
    // This column is narrower than the app, so keep the row's own stacked layout at every width.
    <div className="space-y-2.5 [&_.xl\:flex]:block [&_.xl\:mt-0]:mt-2">
      {rows.map((workflow) => (
        <WorkflowRow
          key={workflow.id}
          workflow={workflow}
          allTags={INITIAL_TAGS}
          usageCounts={usage}
          selected={selected.includes(workflow.id)}
          userRole="Admin"
          isTagPopoverOpen={openId === workflow.id}
          onTagPopoverChange={(open) => setOpenId(open ? workflow.id : null)}
          onToggleSelect={(id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
          onToggleActive={(id) => update(id, (w) => ({ isActive: !w.isActive }))}
          onToggleTag={(id, tagId) =>
            update(id, (w) => ({
              tagIds: w.tagIds.includes(tagId) ? w.tagIds.filter((t) => t !== tagId) : [...w.tagIds, tagId],
            }))
          }
          onCreateAndAssignTag={() => null}
          onOpenTagManager={noop}
          onViewExecutions={noop}
          onDuplicateWorkflow={noop}
          onSubmitAsTemplate={noop}
          onDeleteWorkflow={noop}
          onRestrictedAttempt={noop}
        />
      ))}
    </div>
  );
}

export function RemovableTagExample() {
  const [shown, setShown] = useState(true);
  const tag = INITIAL_TAGS[2];
  return shown ? (
    <TagBadge tag={tag} onRemove={() => setShown(false)} />
  ) : (
    <button type="button" onClick={() => setShown(true)} className="text-[12.5px] font-medium text-[#4C5AFF] hover:underline">
      Bring it back
    </button>
  );
}

export function DialogExample() {
  const [open, setOpen] = useState(false);
  const tag = INITIAL_TAGS[2];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-8 rounded-md border border-[#DCE2EC] bg-white px-3 text-[12.5px] font-medium text-[#1E293B] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
      >
        Open the delete dialog
      </button>
      {open && (
        <DeleteTagModal
          tag={tag}
          affectedWorkflows={INITIAL_WORKFLOWS.filter((w) => w.tagIds.includes(tag.id))}
          onConfirmDelete={() => setOpen(false)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
