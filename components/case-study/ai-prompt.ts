export const AI_PROMPT = `Build a working, clickable prototype of "Workflow Tags" for appse ai, an integration platform where teams automate work between business apps such as Shopify, SAP and Salesforce.

## Context
Users say: "I can't organize my workflows to find them quickly or group related ones together." Two patterns cause this:
1. The same workflow type is copied by different departments. Sales, HR and Finance each have an approval flow, and they look alike in the list.
2. Several different workflows belong to one business process. Order Sync, Invoice Sync, Inventory Update and Shipping Alert are all part of Order-to-Cash, but nothing in the list connects them.

Extend the existing Workflows screen. Do not redesign the product.

## Product reference
I will attach screenshots of the current app. Where they differ from this prompt, follow the screenshots.
- Left sidebar, #F1F5F9: Home, Credentials, Workflows, Notifications. Account card and Upgrade button at the bottom.
- White workspace. Page title "Workflows", search field and a "+ Create" button.
- Each workflow is a bordered horizontal row: app logos, name, last modified, owner photo, "View executions", on/off switch, "⋮" menu.
- Inter font. Primary #4C5AFF, hover #124ACC, text #0F172A, muted text #64748B, borders #E2E8F0.
- 6px corners on controls, 8px on rows and dialogs. No gradients. Shadows only on menus and dialogs.

## Tech
Next.js App Router, React, TypeScript and Tailwind CSS. No backend. Save changes in localStorage and add a "Reset demo data" action.

## Tag model
- A tag has a name, a category, one of 8 colours and an optional description.
- There are two categories: Department and Process. A workflow can have several tags from each.
- Workflow type (Approval, Sync, Alert, Automation) is a property of the workflow, not a tag.
- Tags are shared by the whole workspace.
- Tell the categories apart by shape as well as colour.

## Screens and states
1. Workflows list. Show tags on each row, with at most 3 visible and the rest behind "+N". Untagged rows show "+ Add tag".
2. Search and filter bar. Search by name, type, tag or app. Filters for Department, Process, Workflow Type and Untagged. Show active filters as removable chips with "Showing X of Y" and "Clear filters". Group by None, Department or Process. Sort by last modified or name.
3. Inline tagging. Clicking a row's tags opens a searchable picker grouped by category. Changes save immediately. Support arrow keys, Enter and Esc. Allow creating a tag without leaving the picker.
4. Bulk tagging. Selecting rows shows a bar with the count, "Add Tags" and "Remove Tags". Show when a tag is on only some of the selected rows, such as "2/3". Adding never replaces existing tags. Confirm before applying, then offer Undo.
5. Manage Tags. A tab beside the workflow list. Show each tag's category, colour and workflow count. Clicking the count opens the filtered list. Support create, edit, recolour, merge and delete.
6. Delete confirmation. Name the affected workflows and state that the workflows themselves will not be deleted.

## Filter rules
- Within one category, match any selected value: Sales or Finance.
- Across categories, match all of them: Finance and Approval.
- Let people switch to "every tag" or "any tag".

## Sample data
Pattern 1, same type and different departments:
- Sales Approval: Sales
- HR Approval: HR, Employee Onboarding
- Finance Approval: Finance, Procure-to-Pay
- Expense Reimbursement Approval: Finance, Record-to-Report

Pattern 2, one process:
- Order Sync: Sales, Order-to-Cash
- Invoice Sync: Finance, Order-to-Cash
- Inventory Update: Operations, Order-to-Cash
- Shipping Alert: Operations, Order-to-Cash

Edge cases:
- Global ERP Master Orchestration: 9 tags
- Legacy PrestaShop Order Feed: Operations, O2C (a duplicate of Order-to-Cash)
- Workflow 2: no tags
- SOX Compliance Ledger Sync: protected, Finance and Legal & Compliance

## Constraints and edge cases
- Block exact duplicates, ignoring case and spaces: "sales" when "Sales" exists.
- Warn about likely duplicates and offer the existing tag: "O2C" for Order-to-Cash, "SLS" for Sales.
- Merging moves every workflow to the remaining tag and never adds it twice.
- Deleting a tag never deletes or changes a workflow.
- Adding or removing a tag does not change "last modified".
- Admins can do everything. Editors can create, edit and assign tags, but cannot merge or delete them, or tag protected workflows. Viewers can only look and filter.
- Include empty states for no workflows, no results and no tags.
- Work at 1440px, 900px and 390px without sideways scrolling.
- Everything works by keyboard, with a visible focus outline and labels on icon buttons.

## Done when
- Department = Sales shows only workflows tagged Sales.
- Process = Order-to-Cash shows exactly the four workflows in pattern 2.
- Department = Finance with Type = Approval shows Finance Approval and Expense Reimbursement Approval.
- Bulk tagging changes only the selected workflows, and Undo restores them.
- Merging and deleting tags leaves the number of workflows unchanged.
- The production build passes with no errors.
`;
