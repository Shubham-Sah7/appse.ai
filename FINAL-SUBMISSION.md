# Appse AI — Workflow Tagging Assignment Submission

**Role:** Senior Product Designer  
**Product:** Appse AI (Workflows)  
**Prototype URL:** http://localhost:3000

---

## 01. Problem Understanding

### The Problem
As customer accounts scale in Appse AI, the Workflows list becomes flat and difficult to scan. Teams rely purely on workflow names and last-modified timestamps to locate automations, which breaks down once multiple departments build similar flows or when several distinct workflows operate together as one business process.

### Problem Statement
Automation builders, department leads, and operations owners need a fast, structured way to classify and filter workflows across multiple dimensions without altering how workflows run or forcing single-location folder hierarchies.

### Two Core User Scenarios
1. **Department-Based Organisation (Similar workflows, different owners):**  
   Workflows like `Sales Approval`, `HR Approval`, and `Finance Approval` share nearly identical names and structures. Users need to identify which team owns each workflow and filter down to their department to avoid opening or editing the wrong flow.
2. **Process-Based Organisation (Different workflows, shared business process):**  
   Workflows like `Order Sync`, `Invoice Sync`, `Inventory Update`, and `Shipping Alert` have different names and app connectors, yet all four belong to the **Order-to-Cash** process. Process owners need to view and manage them together as one connected group.

---

## 02. Discovery & Framing

### Clarification Questions Asked Before Designing
1. **Are tags shared across the workspace or personal to each user?**  
   *Working assumption:* Tags are workspace-wide so teams see a consistent taxonomy across `Sales`, `Finance`, `HR`, and `Operations`.
2. **Should tag categories be open-ended or structured?**  
   *Decision:* Structured into two fixed categories (**Department** and **Process**), keeping **Workflow Type** (`Approval`, `Sync`, `Alert`, `Automation`) as an intrinsic workflow attribute.
3. **When users select multiple tags in a filter, should results match ALL or ANY?**  
   *Decision:* Default to faceted matching (`OR` within a category, `AND` across categories), with a visible selector to switch to `Every tag (Strict AND)` or `Any tag (OR)`.
4. **How should bulk tagging handle workflows that already have tags?**  
   *Decision:* Bulk assignment merges selected tags onto existing ones rather than replacing them, and surfaces partial-selection states (`2/3`) clearly.
5. **How do we prevent tag sprawl (`O2C`, `o2c`, `Order-to-Cash`)?**  
   *Decision:* Block exact case-insensitive duplicates, warn on normalized/alias overlaps, and provide a lossless Merge flow in Tag Management.
6. **What happens to workflows when a tag is deleted, and who can edit tags?**  
   *Decision:* Deleting a tag only unassigns it—workflows are never deleted. Read-only (`Viewer`) and `Protected` workflow states prevent unauthorized edits.

### Jobs To Be Done (JTBD)
- **Department Lead:** *When reviewing approvals for my team, I want to filter workflows by my department so I only see and act on workflows I own.*
- **Process Owner:** *When monitoring an end-to-end process like Order-to-Cash, I want to group and filter all related workflows across apps so I can verify everything in one view.*
- **Workspace Admin:** *When multiple teams create workflows over time, I want to standardize, merge, and clean up tags without breaking any running automations.*

---

## 03. Proposed Solution

We introduced a **two-category Workflow Tagging system** integrated directly into the existing Appse AI Workflows workspace:

- **Department Tags:** `Sales`, `HR`, `Finance`, `Operations`, `IT & Security`, `Customer Success`, `Legal & Compliance`
- **Process Tags:** `Order-to-Cash`, `Procure-to-Pay`, `Employee Onboarding`, `Record-to-Report`, `Lead-to-Cash`, `Return-to-Vendor` (plus legacy alias `O2C` to demonstrate merging)

### Why This Solution Was Chosen
- **Over single-parent folders:** A workflow like `Invoice Sync` belongs to both `Finance` (Department) and `Order-to-Cash` (Process). Folders force an artificial choice; multi-category tags support both views at once.
- **Over flat uncategorized tags:** Unstructured tags quickly mix team names, processes, and workflow types (`Approval`) into one noisy list. Separating `Department` and `Process` makes filtering and grouping predictable.
- **Visual continuity:** Preserves Appse AI's pale blue-grey sidebar (`#F1F5F9`), white workspace, `#4C5AFF` primary actions, subtle borders, horizontal card rows, and `APPSCONNECT` footer.

---

## 04. Key Features

### 1. Individual Tag Assignment
- Click any workflow's tag area (`+ Add tag`, existing tag pills, `+`) or `⋮ → Edit tags` to open a viewport-aware searchable popover grouped by **Department** and **Process**.
- Supports keyboard navigation (`↑` / `↓`, `Enter`, `Esc`), instant save with toast feedback, direct `×` removal on badges, and inline tag creation.

### 2. Bulk Tag Assignment
- Multi-select row checkboxes and a `Select all` toolbar control reveal a sticky contextual bulk bar showing the selection count.
- **Add Tags:** Displays tags present on all or some selected rows (`On all`, `2/3`), preserves existing tags, supports creating and staging a new tag inline, and offers `Undo` in the confirmation toast.
- **Remove Tags:** Lists only tags currently applied to the selected workflows and detaches chosen tags safely.

### 3. Tag Management (`Manage Tags`)
- Accessible from the `Manage Tags` tab in Workflows and directly from filter dropdown footers.
- Displays tag badge preview, category, inline editable 8-color swatch picker, description, and clickable workflow counts (clicking jumps to `All workflows` filtered by that tag).
- Supports creating, renaming, recoloring, merging duplicates, and deleting tags.

### 4. Search & Multi-Tag Filtering
- Keyword search matches workflow names, types, assigned tags, and app connectors.
- Filter dropdowns for `Department`, `Process`, and `Workflow Type`, plus `Untagged` and quick `Views` presets (`Department = Sales`, `Process = Order-to-Cash`, `Finance + Approval`, `Untagged`).
- Active filter chips display current selections, result counts (`Showing X of Y`), boolean match logic, and a 1-click `Clear filters` action.

### 5. Workflow Grouping
- `Group` selector organizes workflows into collapsible sections by **Department** or **Process** (multi-tagged workflows appear under each relevant group; workflows without a tag in that axis group under `No Department tag` / `No Process tag`).

### 6. Duplicate Prevention & Edge Cases
- **Duplicate detection:** Blocks exact case-insensitive/trimmed duplicates (`"sales"` → `"Sales"`) with 1-click reuse/merge, and flags alias/normalized overlaps (`O2C ↔ Order-to-Cash`, `"order to cash"`).
- **8+ tags overflow:** `Global ERP Master Orchestration` carries 9 tags, rendering 3 pills plus a clickable `+6` popover grouped by category.
- **Delete safety:** Confirmation modal lists affected workflow names and confirms workflows will not be deleted.
- **Empty & restricted states:** Dedicated empty states for empty workflow list, `Submitted workflows`, zero search/filter results, and untagged rows, plus `Protected` workflow locks and an `Admin / Editor / Viewer` role switcher in the sidebar account card.

---

## 05. Design Decisions

### Important UX Decisions & Tag Categories
- **Category + Icon + Color encoding:** Every pill pairs a restrained 8-color enterprise palette with a category icon (`Building2` for Department, `GitBranch` for Process) so Department and Process tags remain distinguishable without relying on color alone.
- **Keeping Workflow Type separate:** `Approval`, `Sync`, `Alert`, and `Automation` stay structured workflow attributes rather than tags, preventing redundant tags while allowing queries like `Department = Finance` + `Workflow Type = Approval`.
- **Immediate inline saves vs. staged bulk confirmation:** Single-row toggles save immediately to minimize clicks; bulk actions stage selections and preview impact because batch edits affect multiple workflows at once.

### Permissions & Data Safety
- Tagging or removing tags does not overwrite `Last modified` timestamps, preventing routine organisation from burying genuinely edited workflows in `Last modified` sorting.
- Deleting or merging tags updates only tag references (`tagIds`)—never workflow definitions or execution history.
- Mixed bulk selections (e.g., `Editor` selecting both standard and `Protected` workflows) clearly warn how many protected rows will be skipped while safely updating editable rows.

### Key Trade-Offs
- **Flat list + collapsible grouping vs. nested folders:** Grouping dynamically by `Department` or `Process` solves cross-cutting visibility without data duplication, at the trade-off that a multi-tagged workflow appears under each matching group header when grouped.
- **Capping visible row tags at 3 (`+N`):** Keeps row heights uniform and scannable across 14+ workflows, requiring one click on `+N` when a workflow carries many tags.
- **Client-side `localStorage` persistence:** Enables fast, realistic end-to-end testing in a frontend prototype without backend latency or server setup, though multi-user sync is out of scope.

---

## 06. User Journey

### Primary Tagging & Discovery Journey
1. **Scan:** User opens `Workflows` (`All workflows`) and immediately sees app connectors, workflow type, and Department/Process tags beneath or alongside each workflow title.
2. **Assign:** To organize an untagged workflow (`Amazon Returns Webhook`), the user clicks `+ Add tag`, searches or selects `Operations` (Department) and `Return-to-Vendor` (Process), and sees instant row and toast confirmation.
3. **Bulk Organize:** To tag multiple unorganized flows together, the user checks rows, clicks `Add Tags` on the sticky bulk bar, stages tags across categories, and applies without losing existing tags.
4. **Find Related Workflows:**
   - **By Department:** Select `Department → Sales` to see `Order Sync`, `Sales Approval`, and `Quote-to-Order Sync`.
   - **By Business Process:** Select `Process → Order-to-Cash` to see `Order Sync`, `Invoice Sync`, `Inventory Update`, and `Shipping Alert`, then switch `Group: Department` to view ownership across teams.
   - **Combined:** Combine `Department = Finance` and `Workflow Type = Approval` to isolate `Finance Approval` and `Expense Reimbursement Approval`.
5. **Maintain Taxonomy:** In `Manage Tags`, admins resolve duplicate warnings (`O2C → Order-to-Cash`), edit colors/names, and delete unused tags safely.

---

## 07. Testing & Validation

### What Was Tested
- **Automated logic & scenario suite** (`qa_test_suite.ts`, 22 assertions): Verified search (names, tags, connectors, empty search), all three filter scenarios (`Department = Sales`, `Process = Order-to-Cash`, `Finance + Approval`), strict `AND` / `OR` / faceted modes, grouping by Department and Process, duplicate/alias detection, bulk add/remove isolation, surgical `Undo`, tag rename/recolor/merge/delete non-destructiveness, 9-tag overflow data, and empty workflow arrays.
- **Build & static analysis:** Ran `npm run lint` (ESLint) and `npm run build` (Next.js `16.5.3` Turbopack) after final edits with zero errors.
- **Local server verification:** Confirmed http://localhost:3000 returns HTTP `200`, valid SSR output, and Turbopack JS chunks.

### Key Issues Fixed During QA
- Keyed inline tag popovers by `${groupKey}:${wf.id}` so multi-tagged rows appearing in two groups do not dismiss each other.
- Excluded the `+` trigger element from outside-click detection and used `useLayoutEffect` positioning so `⋮ → Edit tags` flips upward accurately near the bottom of the viewport.
- Added `scrollIntoView` for keyboard arrow navigation and two-step `Esc` behavior inside inline tag creation.
- Scoped bulk `Undo` to restore `tagIds` only on targeted workflows rather than overwriting unrelated edits.
- Added `Delete workflow` (with `Undo`) and a dedicated `"No workflows yet"` empty state for `All workflows`, hid `<FilterBar />` on empty tabs, fixed `overflow-x-auto` color-picker clipping in Tag Manager, and enabled sidebar collapse on tablet (`md:`).

### Known Limitations
- Persistence uses browser `localStorage` (`appse_ai_workflow_tags_v1`) with no backend database or concurrent user conflict resolution.
- Role permissions (`Admin`, `Editor`, `Viewer`) are simulated client-side via the sidebar account menu for demonstration purposes.
- Automated headless Chrome DevTools browser click-through could not run because `DevToolsActivePort` was unavailable in this environment; UI interactions were verified via code audit, unit/integration assertions, build checks, and live HTTP/SSR verification.

---

## 08. Future Improvements

After validating with real Appse AI customers:
1. **Saved Custom Views:** Let teams pin recurring filter combinations (e.g., `"My Department"`, `"Order-to-Cash Production"`) as persistent workspace tabs.
2. **Smart Tag Suggestions:** Suggest tags automatically from connected apps (e.g., `Stripe` + `NetSuite` → suggest `Finance` / `Order-to-Cash`) when a workflow is created.
3. **Backend RBAC & Audit Trail:** Enforce tag governance permissions server-side and record who created, merged, or renamed workspace tags.
4. **Cross-Page Tag Surfaces:** Display and edit workflow tags directly inside the Workflow Canvas Editor header and filter execution history logs by tag.

---

## 09. Prototype

- **Local Preview URL:** http://localhost:3000
- **Tech Stack:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript, Tailwind CSS v4, Lucide icons (`lucide-react`).

### Project Setup
```bash
npm install
npm run dev
```

Additional commands:
```bash
npm run lint    # Run ESLint checks
npm run build   # Create production build
```

*(Tip: Click the `Admin ▾` role badge in the bottom-left sidebar user card to switch between `Admin`, `Editor`, and `Viewer` permissions, or click `Reset demo data` to restore the initial 14 workflows and 14 tags.)*
