# Appse AI Workflow Tagging — 3-Minute Presentation Walkthrough

**Target Time:** ~3 minutes (430 words)  
**Preview URL:** http://localhost:3000 *(Click `Admin ▾` in the sidebar menu → `Reset demo data` before starting)*

---

## 0:00 – 0:35 | Problem & Framing
> "As accounts grow in Appse AI, users run into two distinct problems when finding workflows. First, similar workflows across teams—like `Sales Approval`, `HR Approval`, and `Finance Approval`—look alike, making it easy to open or edit the wrong department's flow. Second, related workflows across one end-to-end process—like `Order Sync`, `Invoice Sync`, `Inventory Update`, and `Shipping Alert`—have completely different names, yet all belong to **Order-to-Cash**.
>
> Instead of single-parent folders—which force a workflow to pick either a department or a process—we designed a **two-category Workflow Tagging system** inside Appse AI's existing light-theme UI."

---

## 0:35 – 1:15 | Solution & Visual Alignment
> "Every workflow can carry structured **Department** tags (`Sales`, `HR`, `Finance`, `Operations`) and **Process** tags (`Order-to-Cash`, `Procure-to-Pay`, `Employee Onboarding`), while keeping **Workflow Type** (`Approval`, `Sync`, `Alert`) as a native workflow property.
>
> Visually, we preserved Appse AI's exact shell—the `#F1F5F9` sidebar, white workspace, `#4C5AFF` primary actions, connector icon tiles, and horizontal card rows. Each tag pairs a restrained color with a category icon (`Building` for Department, `Branch` for Process) so users never rely on color alone. For workflows with many tags—like `Global ERP Master Orchestration` here with 9 tags—we cap visible pills at 3 and collapse the rest into an interactive `+6` popover so rows stay scannable."

---

## 1:15 – 2:20 | Live Prototype Walkthrough
> 1. **Inline Tagging:** "To tag an unorganized workflow like `Amazon Returns Webhook`, I click `+ Add tag`—or `Edit tags` from the row menu. I get an autofocused, keyboard-navigable dropdown grouped by Department and Process. Selecting `Operations` and `Return-to-Vendor` saves immediately with visual confirmation."
> 2. **Bulk Tagging:** "For existing untagged accounts, I select multiple workflows using the checkboxes. A sticky bulk toolbar appears, showing how many rows are selected. Clicking `Add Tags` shows partial states across the selection, lets me stage or create tags, and merges them without overwriting existing tags—with an `Undo` option."
> 3. **Filtering & Grouping:** "Finding workflows covers both core scenarios. Filtering `Department = Sales` isolates all 3 Sales workflows. Switching to `Process = Order-to-Cash` surfaces the 4 Order-to-Cash workflows—and toggling `Group: Department` shows who owns each step. I can also combine `Department = Finance` with `Workflow Type = Approval` to narrow down to finance approvals."
> 4. **Tag Manager & Safety:** "Clicking `Manage Tags` opens the workspace taxonomy table. Here we catch near-duplicates—like legacy `O2C` alongside `Order-to-Cash`—so admins can merge them cleanly without losing associations. Exact duplicates like `'sales'` are blocked on creation. And deleting a tag opens a clear confirmation listing affected workflows, explicitly reassuring users that workflows themselves will never be deleted."

---

## 2:20 – 3:00 | Key Trade-Offs & Close
> "Three deliberate product trade-offs shaped this design:
> 1. **Two fixed tag categories** instead of free-form tags, preventing `Sales` vs `Approval` clutter.
> 2. **Immediate inline saves vs. staged bulk confirmations**, balancing speed on single rows against safety on multi-row updates.
> 3. **Non-destructive governance:** tagging never alters `Last modified` dates, and deleting tags never touches workflows—verified across our `Admin`, `Editor`, and `Viewer` permission roles in the sidebar.
>
> Overall, the goal was a quiet, enterprise-focused extension that feels native to Appse AI from day one. Happy to walk through any flow or design decision in detail."
