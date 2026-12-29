# Appse AI: Workflow Tags — Solution & Implementation

**Status:** Interactive prototype implemented and verified  
**Last updated:** 29 December 2026

---

## 1. Final Solution Approach

As Appse AI accounts grow, automation builders and operations teams face two core organizational challenges:

1. **Department differentiation (similar names, different owners):** Workflows such as `Sales Approval`, `HR Approval`, and `Finance Approval` share similar patterns across teams and can be confused or edited by the wrong team.
2. **Cross-cutting business processes (different names, shared lifecycle):** Workflows such as `Order Sync`, `Invoice Sync`, `Inventory Update`, and `Shipping Alert` have distinct names and connector pairs, yet collectively form the **Order-to-Cash** process.

Rather than introducing rigid single-parent folders (which force a workflow to pick either a department *or* a process), the implemented solution introduces a **two-category structured tagging system** integrated directly into Appse AI's existing Workflows workspace:

- **Department tags:** `Sales`, `HR`, `Finance`, `Operations`, `IT & Security`, `Customer Success`, `Legal & Compliance`
- **Process tags:** `Order-to-Cash`, `Procure-to-Pay`, `Employee Onboarding`, `Record-to-Report`, `Lead-to-Cash`, `Return-to-Vendor`, plus a legacy alias `O2C` to demonstrate deduplication and merging.

A workflow can carry multiple tags across both categories simultaneously, while existing workflow types (`Approval`, `Sync`, `Alert`, `Automation`) and connector metadata remain first-class properties.

---

## 2. Visual & Design Language Alignment

Built strictly from the Appse AI product screenshots as the visual source of truth:

- **Palette & Surfaces:** Light-only UI (`#FFFFFF` workspace canvas, `#F1F5F9` pale blue-grey left sidebar, `#E4E8F0` subtle dividers, `#0F172A` primary navy/slate ink, `#64748B` muted metadata, `#4C5AFF` primary interactive actions).
- **Preserved Appse AI Shell:** Left collapsible sidebar (`Home`, `Credentials`, `Workflows`, `Notifications` with `New` badge, `Help & support` shortcut guide, user card for `Shubham Sah / Unscript / Free`, `Upgrade` CTA), `Powered by APPSCONNECT` footer, upgrade growth banner, underline tab bar (`All workflows`, `Submitted workflows`, `Manage Tags`), search input (`Search workflows, tags, or apps...`), `+ Create` CTA, and horizontal workflow row cards with connector icon clusters, owner avatar, `View executions` button, active switch, and `⋮` menu.
- **Restraint:** Zero dark mode, zero purple gradients, zero glassmorphism, and compact enterprise control sizing (`22px` tag pills, `32px` filter controls, `36px` primary buttons).

---

## 3. Screen Descriptions

### Screen 1: Workflows List (`All workflows`)
- Preserves the horizontal card-row architecture of Appse AI while adding:
  - Leading multi-select checkboxes and a toolbar `Select all` (`Selected (N)`) checkbox.
  - Inline **Department** and **Process** tag chips positioned cleanly inside the row (aligned inline on wide desktop and stacked beneath metadata on narrower/tablet viewports) so they support scanning without displacing the workflow name or connector icons.
  - Filter & Grouping toolbar (`Department`, `Process`, `Workflow Type`, `Untagged`, `Views` presets, `Group: None / Department / Process`, `Sort: Last modified / Name`), plus direct `Manage tags` links inside filter dropdowns alongside the `Manage Tags` tab.
  - Sticky contextual `BulkActionToolbar` that remains visible while scrolling when 1 or more rows are checked.

### Screen 2: Inline Tag Assignment (`InlineTagPopover`)
- Triggered by clicking any workflow's tag strip (`+ Add tag`, existing tag pills, `+` button) or selecting **Edit tags** inside the workflow `⋮` menu.
- Automatically detects viewport space and flips upward near the bottom of the screen, elevating the parent row (`z-30`) so the dropdown never slips under sibling cards.
- Displays currently assigned tags with quick `×` removal, an autofocused search bar with full keyboard navigation (`↑`/`↓` highlight, `Enter` to toggle or start creating, `Esc` to close), tags grouped under **Department** and **Process** with usage counts, immediate toggle saves with toast feedback, and inline tag creation with category + 8-color palette + duplicate/similar-tag checks.

### Screen 3: Bulk Tag Assignment (`BulkActionToolbar`)
- Sticks cleanly to the top of the list (`sticky top-3 z-30`) whenever `≥ 1` workflow is selected, showing exact selection count and skipping protected/read-only workflows with an explicit warning.
- **`Add Tags`:** Searchable, category-grouped picker showing partial-selection states (`On all`, `2/3` indeterminate dash, or unselected), inline **Create new tag & stage**, a confirmation summary that preserves existing workflow tags, brief saving state, and an `Undo` action in the success toast.
- **`Remove Tags`:** Scopes exclusively to tags present on at least one editable selected workflow, displays affected counts and confirmation copy, and detaches only chosen tags without altering workflows.

### Screen 4: Tag Management (`TagManagerView`)
- Accessible from the `Manage Tags` tab in Workflows, filter dropdown footers, and the inline tag popover.
- Displays a top **duplicate tag alert banner** when potential duplicate pairs exist (e.g., `O2C` and `Order-to-Cash`) with a 1-click `Review & Merge` trigger.
- Displays each tag's live badge preview, category (`Department` / `Process`), viewport-aware color swatch popover (flips upward on bottom rows so table scrolling never clips it), description, and clickable workflow usage count (clicking jumps straight to `All workflows` filtered by that tag).
- Supports creating tags, editing/renaming/recoloring tags, **merging duplicate tags**, and deleting tags with an impact modal.

### Screen 5: Filtering and Grouping (`FilterBar` + `WorkflowsWorkspace`)
- Supports multi-tag filtering across `Department` and `Process` (with autofocused search inside filter dropdowns and `Esc` closing), combined with `Workflow Type` (`Approval`, `Sync`, `Alert`, `Automation`), `Untagged`, and keyword search (`name`, `type`, `tag`, or `connector`).
- Demonstrates the three core scenarios manually and via 1-click **Saved Filter Views**:
  1. `Department = Sales` → `Sales Approval`, `Order Sync`, `Quote-to-Order Sync`
  2. `Process = Order-to-Cash` → `Order Sync`, `Invoice Sync`, `Inventory Update`, `Shipping Alert`
  3. `Department = Finance` + `Workflow Type = Approval` → `Finance Approval`, `Expense Reimbursement Approval`
- Displays removable active filter chips, live `Showing X of Y` count, plain-language boolean logic switcher (`All groups (AND)`, `Every tag (Strict AND)`, `Any tag (OR)`), and `Clear filters`.
- Supports collapsible grouping by **Department** or **Process** (with multi-tagged workflows appearing in each relevant group and untagged items collected in `No Department tag` / `No Process tag`).

### Screen 6: Confirmation & Edge Cases
- **Delete tag confirmation modal:** Lists exact count and names of affected workflows and explicitly confirms: *"Workflows will NOT be deleted."*
- **Duplicate & near-duplicate warnings:** Blocks exact case-insensitive/trimmed duplicates (`"sales"` vs `"Sales"`) with 1-click reuse/merge, and warns on normalized/alias matches (`"order to cash"` or `"O2C"` vs `"Order-to-Cash"`).
- **Empty search/filter state:** Explains why zero results matched (including strict `AND` hints) and provides a 1-click `Reset search & filters` action.
- **Empty tag state:** Untagged workflows (`Workflow 2`, `Amazon Returns Webhook`) show a subtle dashed `+ Add tag` prompt; Tag Manager shows an empty-state call-to-action when cleared or unmatched.
- **8+ tags overflow indicator (`+N`):** `Global ERP Master Orchestration` carries 9 tags across both categories, displaying 3 visible pills + a clickable `+6` pill that reveals a categorized popover of all 9 tags with inline removal.
- **Permission-restricted actions:** Demonstrated two ways:
  1. Per-workflow protection (`SOX Compliance Ledger Sync` marked `Protected`) restricts `Editor` edits.
  2. Interactive role switcher (`Admin`, `Editor`, `Viewer`) in the sidebar account card demonstrates disabled controls, lock badges, and explanatory permission warnings across inline, bulk, and Tag Manager actions.

---

## 4. UX Decisions & Interaction Behaviour

- **Category + Icon + Color encoding:** Tag pills pair a restrained 8-color enterprise palette with a distinct category icon (`Building2` for Department, `GitBranch` for Process) so Department vs. Process distinction never relies on color alone.
- **Faceted default filter logic:** Selecting multiple tags within a category (`Sales` + `HR`) defaults to `OR`, while combining across categories (`Finance` + `Approval` or `Sales` + `Order-to-Cash`) applies `AND`. A visible `Match` selector lets power users switch to strict `All (AND)` or broad `Any (OR)` when ≥ 2 filter units are active.
- **Immediate inline saves vs. staged bulk confirmation:** Single-workflow tag toggles commit immediately with toast feedback (minimizing clicks), whereas multi-workflow bulk add/remove actions stage selections and preview impact with an `Undo` option (preventing accidental workspace-wide edits).
- **Non-destructive lifecycle:** Deleting or merging tags updates `tagIds` across workflows cleanly, updates active filters, and never removes workflow records.

---

## 5. Assumptions

- Tags are workspace-wide (shared taxonomy across all members of an organization such as `Unscript`), rather than personal per-user labels.
- Tag categories are fixed to two primary enterprise axes (`Department` and `Process`) to avoid taxonomy sprawl while keeping `Workflow Type` as a structured workflow attribute.
- Persistence uses browser `localStorage` (`appse_ai_workflow_tags_v2`) with an instant **Reset demo data** action in the sidebar account menu; no backend API is required.

---

## 6. Technical Implementation Details

- **Stack:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`), React `19.3.1`, TypeScript, Tailwind CSS v4, Lucide React (`lucide-react`).
- **State & Hydration Safety:** `lib/workspace-store.ts` uses React's `useSyncExternalStore` backed by `localStorage` and a deterministic `SERVER_SNAPSHOT`, guaranteeing zero SSR/client hydration mismatches and zero `setState`-in-effect lint violations.
- **Key Modules:**
  - `types/workflow.ts` — Strongly typed domain models for tags, workflows, filters, grouping, roles, and toasts.
  - `data/seed.ts` — Curated 8-color palette, 14 tags (7 Department, 7 Process), and 14 realistic Appse AI workflows covering all prompt cases.
  - `lib/tag-utils.ts` — Normalization, exact/alias duplicate detection, faceted/AND/OR filtering, and Department/Process grouping logic.
  - `components/AppShell.tsx` & `components/Sidebar.tsx` — Authentic Appse AI navigation shell, collapse toggle, role switcher, and demo reset.
  - `components/WorkflowsWorkspace.tsx` — Main orchestration for tabs, search, filtering, grouping, inline editing, bulk updates, modals, and toasts.
  - `components/WorkflowRow.tsx`, `components/WorkflowTagCell.tsx`, `components/InlineTagPopover.tsx`, `components/TagBadge.tsx` — Row card and inline tag assignment experience.
  - `components/BulkActionToolbar.tsx` — Multi-select bulk Add/Remove tag workflow.
  - `components/TagManagerView.tsx` & `components/Modals.tsx` — Dedicated Tag Manager, duplicate warnings, merge preview, delete confirmation, workflow creation, and execution/canvas preview.
  - `components/Avatar.tsx`: Teammate photos, with the product's initial avatar as the fallback.
  - `components/SectionPages.tsx`: Home, Credentials and Notifications pages.
- **Reference sources:** Colours come from the public stylesheet of workflow.appse.ai. The Home, Credentials, delete dialog and success message patterns come from screenshots on docs.appse.ai.
- **Sample content:** Teammates, credentials and notifications are fictional. Portraits are stock images from randomuser.me, and app logos belong to their owners.

---

## 7. Post-Implementation UX Review & Refinements

A critical design review against the Appse AI screenshots and core user flows identified and resolved several usability and polish gaps:

1. **Row Spacing & Tag Column Balance:** Reduced connector cluster width (`w-8` tiles in a `108px` container) and tuned title column width (`270px` on `xl`) so titles, badges, and up to 3 tags + `+N` overflow sit cleanly without cramped wrapping, while elevating active popover rows (`z-30`) above siblings.
2. **Keyboard-First Inline Tagging:** Added `↑`/`↓` row highlighting, `Enter` toggle/create, and `Esc` closing inside `InlineTagPopover`, plus `autoFocus`, clear `×` buttons, `Esc` closing, and `Manage tags` links inside filter dropdowns.
3. **Sticky Bulk Bar & In-Context Tag Creation:** Made `BulkActionToolbar` sticky (`sticky top-3 z-30`), fixed narrow-viewport dropdown alignment (`left-0 sm:left-auto sm:right-0`), renamed `Select` to `Select all`, and enabled creating a new tag right inside bulk `Add Tags`.
4. **Tag Manager Governance & Overflow Fix:** Fixed `overflow-x-auto` table clipping on the inline color picker (upward flip on bottom rows + `md:overflow-visible`) and added a top duplicate-pair alert strip (`O2C` vs `Order-to-Cash`) with 1-click `Review & Merge`.
5. **Destructive Confirmation & Saving States:** Styled `DeleteTagModal`'s primary confirm button in destructive red (`#DC2626`) with loading indicators (`Loader2`) on tag modal saves, deletes, and bulk commits, plus an interactive **Tagging Guide & Shortcuts** dialog under `Help & support`.

---

## 8. QA Testing Report

### Features Tested
- **Workflow List:** Keyword search across workflow name, type, assigned tags, and app connectors; individual row selection and multi-selection; `Department` (`Sales`, etc.), `Process` (`Order-to-Cash`, etc.), `Workflow Type` (`Approval`, etc.), `Untagged`, `Views` presets, and boolean match modes (`All groups (AND)`, `Every tag (Strict AND)`, `Any tag (OR)`); collapsible grouping by `Department` and `Process`.
- **Tag Assignment:** Inline tag popover triggered from both the tag strip and `⋮ → Edit tags`, keyboard navigation (`↑`/`↓`, `Enter`, `Esc`), multi-tag assignment/removal, inline creation, and exact/alias duplicate prevention (`"sales"`, `"order to cash"`, `"O2C"`).
- **Bulk Actions:** Multi-row selection, sticky bulk toolbar, `Add Tags` (including indeterminate partial states and inline tag creation), `Remove Tags`, protection skipping for `Protected` workflows under `Editor` role, and `Undo` behavior.
- **Tag Manager:** Tag creation, renaming, inline color picker, `O2C → Order-to-Cash` duplicate merge with deduplication, tag deletion (verifying workflows remain intact), clickable workflow counts, and cancelled delete/merge modal paths.
- **Edge Cases:** Empty workflow list state (`All workflows` & `Submitted workflows`), empty search/filter recovery state, no-match strict `AND` filters, 9-tag overflow (`+6` interactive popover on `Global ERP Master Orchestration`), and `Admin` / `Editor` / `Viewer` permission boundaries.

### Issues Discovered & Fixes Implemented
1. **Grouped-view popover collision:** When a multi-tagged workflow appeared under two groups simultaneously (`Group: Department` or `Process`), sharing `wf.id` caused two `InlineTagPopover` instances to mount and immediately dismiss each other. **Fix:** Keyed open popovers by composite `${groupKey}:${wf.id}` instance ID.
2. **Trigger toggle & `Edit tags` flip bug:** Clicking `+` while `InlineTagPopover` was open triggered outside-click close followed by click reopen, and opening via `⋮ → Edit tags` bypassed viewport flip calculation. **Fix:** Passed `anchorRef` into `InlineTagPopover`, ignored anchor clicks in outside-click handler, and positioned dynamically in `useLayoutEffect`.
3. **Keyboard highlight scroll & `Esc` flow:** Keyboard arrow navigation could scroll out of view inside long tag lists, and `Esc` in inline create mode closed the entire popover instead of backing out to the list. **Fix:** Added `scrollIntoView({ block: "nearest" })` and two-stage `Esc` handling (`createMode` → tag list → close).
4. **Empty workflow list state & workflow deletion:** `All workflows` lacked a dedicated `"No workflows yet"` empty state and had no `Delete workflow` menu action to test reaching an empty list cleanly; `Submitted workflows` also displayed `FilterBar` when empty. **Fix:** Added `Delete workflow` (with `Undo`), guarded `<FilterBar />` on `tabBaseWorkflows.length > 0`, and added a dedicated empty workflow state.
5. **Stale bulk `Undo` snapshot:** Bulk `Undo` previously reverted the entire `workflows` array rather than only the affected selection's tags. **Fix:** Scoped `Undo` to restore previous `tagIds` solely for the targeted workflow IDs.
6. **Tablet sidebar collapse hidden:** Collapse button was `hidden lg:flex`, leaving tablet viewports (`768px–1023px`) unable to collapse the `220px` sidebar. **Fix:** Enabled collapse control at `md:` (`hidden md:flex`).

### Known Limitations
- **Local-only state:** All workflows, tags, and role states are stored client-side in browser `localStorage` (`appse_ai_workflow_tags_v2`) with no backend API sync or multi-user conflict resolution.
- **Role switcher simulation:** Workspace roles (`Admin`, `Editor`, `Viewer`) are simulated client-side via the sidebar account menu for demonstration purposes rather than backed by server-enforced RBAC.
- **Automated headless browser check:** Functional logic, filtering, grouping, duplicate checks, TypeScript, ESLint, production build, and live HTTP/SSR responses on `http://localhost:3000` passed; interactive Chrome DevTools browser automation could not run because `DevToolsActivePort` was unavailable in this environment.

---

## 9. Presentation Demo Flow

Use this 8-step walkthrough on `http://localhost:3000` (use **Reset demo data** inside the sidebar account menu between presentations):

1. **Open the Workflows dashboard:** Lands on `All workflows (14)` in Appse AI's pale blue-grey sidebar and white card-row workspace, immediately displaying Department/Process tags, connector tiles, untagged workflows, and the 9-tag `+6` overflow indicator on `Global ERP Master Orchestration`.
2. **Assign Department tags:** Click `+ Add tag` on `Amazon Returns Webhook` (or `⋮ → Edit tags`) and assign `Operations` under **Department** — updates the row immediately with a confirmation toast.
3. **Assign Process tags:** In the same searchable popover, assign `Return-to-Vendor` (or create a new Process tag inline) and inspect the grouped view.
4. **Demonstrate bulk tagging:** Check `Amazon Returns Webhook` and `Workflow 2`, click `Add Tags` in the sticky bulk toolbar, select tags (note partial-selection indicators), click `Apply Tags`, and demonstrate `Undo` / `Remove Tags`.
5. **Filter Sales workflows:** Open `Department` filter (or `Views → Department = Sales`) to isolate `Order Sync`, `Sales Approval`, and `Quote-to-Order Sync` with active filter chips.
6. **Filter Order-to-Cash workflows:** Clear filters, open `Process` filter (`Order-to-Cash`) to show all 4 connected workflows (`Order Sync`, `Invoice Sync`, `Inventory Update`, `Shipping Alert`), then toggle `Group: Department` to view them organized by owning team (`Sales`, `Finance`, `Operations`). Also demonstrate combining `Department = Finance` + `Workflow Type = Approval`.
7. **Demonstrate tag management:** Open the `Manage Tags` tab (or click `Manage tags` from any filter dropdown) to edit names, switch colors via the inline swatch picker, and click any workflow count to jump straight back to filtered workflows.
8. **Show duplicate handling & deletion confirmation:** Use the top duplicate alert banner (`O2C ↔ Order-to-Cash`) to merge duplicate tags without losing workflow associations, test duplicate creation warning (`"sales"`), click `Delete` on `Procure-to-Pay` to show the non-destructive impact modal, and optionally switch the sidebar role badge (`Admin` → `Editor` / `Viewer`) to verify restricted actions.
