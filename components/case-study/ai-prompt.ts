/** The prompts given to Claude, in order, shortened and tidied for reading. */
export const STEP_PROMPTS = [
  {
    title: "1. Set up the project",
    text: `Set up a frontend project with React, TypeScript, Next.js and Tailwind CSS.
Install the dependencies, create a basic working app and run it at localhost:3000.
Fix any build errors and tell me when it is ready.`,
  },
  {
    title: "2. Understand the problem",
    text: `Act as a senior product designer, UX researcher and frontend engineer.
Read the Workflow Tags assignment. Do not design or code yet.
List the user problems, use cases, features, screens and edge cases in PROJECT.md, with a 10-step plan.
Keep confirmed requirements separate from assumptions. Do not invent appse ai patterns.`,
  },
  {
    title: "3. Build the prototype",
    text: `Turn the current version into a complete working prototype. Do not start over.
Cover the workflow list, inline tagging, bulk actions, tag manager, filters and grouping.
These must work: all Sales, all Order-to-Cash, Finance + Approval.
Handle empty states, duplicates, 8+ tags, permissions and safe deletion.
Follow the appse ai screenshots. Test every interaction and fix what breaks.`,
  },
  {
    title: "4. Make it look real",
    text: `Remove anything that looks AI-generated, such as hard shadows.
Match the appse ai brand details in the screenshots.
Use photos of people instead of placeholders. It should look like a real, finished product.`,
  },
  {
    title: "5. Write the case study",
    text: `Add a switcher between the prototype and a case study.
The case study should cover the problem, the solution and everything else in the brief.`,
  },
  {
    title: "6. Document the design system",
    text: `Create a design system for the prototype as well.`,
  },
] as const;

export const AI_PROMPT = `Build a clickable prototype of "Workflow Tags" for appse ai, a platform that automates work between business apps.

## Problem
"I can't organize my workflows to find them quickly or group related ones together."
1. Same type, different teams: Sales, HR and Finance each have an approval flow.
2. Different workflows, one process: Order Sync, Invoice Sync, Inventory Update and Shipping Alert are all Order-to-Cash.

## Look
Extend the existing Workflows screen and follow the attached screenshots.
- Sidebar #F1F5F9, white workspace, bordered rows
- Row: app logos, name, last modified, owner, "View executions", switch, menu
- Inter. Primary #4C5AFF, text #0F172A, muted #64748B
- No gradients. Shadows only on menus, messages and dialogs

## Tags
- Two categories: Department and Process. Several tags per workflow.
- Type (Approval, Sync, Alert, Automation) is a workflow property, not a tag.

## Screens
1. List: up to 3 tags per row, then "+N". "Add tag" when empty.
2. Search and filters: Department, Process, Type, Untagged. Removable chips, result count, group and sort.
3. Inline tagging: searchable picker, saves at once, can create a tag.
4. Bulk tagging: selected count, add or remove, partial states like "2/3", confirm, Undo.
5. Manage Tags: create, rename, recolour, merge, delete, workflow counts.
6. Delete dialog: list affected workflows and say they will not be deleted.

## Rules
- Same category means OR. Different categories mean AND.
- Block exact duplicates ("sales"). Warn on similar ones ("SLS", "O2C").
- Merging or deleting a tag never deletes a workflow.
- Admin: everything. Editor: no merge, delete or protected workflows. Viewer: read only.

## Sample data
- Sales Approval: Sales
- HR Approval: HR, Employee Onboarding
- Finance Approval: Finance, Procure-to-Pay
- Order Sync: Sales, Order-to-Cash
- Invoice Sync: Finance, Order-to-Cash
- Inventory Update and Shipping Alert: Operations, Order-to-Cash
- One workflow with 9 tags, one with none, one protected, one tagged "O2C"

## Build
Next.js, React, TypeScript, Tailwind. Save in localStorage, with a reset.
Include empty and no-result states, keyboard support, and layouts for 1440, 900 and 390px.

## Done when
- Sales, Order-to-Cash and Finance + Approval return the right workflows.
- Bulk edits change only selected rows, and Undo restores them.
- The build passes with no errors.
`;
