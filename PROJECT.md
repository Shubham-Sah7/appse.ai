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

- **Palette & Surfaces:** Light-only UI (`#FFFFFF` workspace canvas, `#F3F5FA` pale blue-grey left sidebar, `#E4E8F0` subtle dividers, `#0F172A` primary navy/slate ink, `#64748B` muted metadata, `#4353FF` / `#4C5AFF` primary interactive actions).
- **Preserved Appse AI Shell:** Left collapsible sidebar (`Home`, `Credentials`, `Workflows`, `Notifications` with `New` badge, `Help & support`, user card for `Shubham Sah / Unscript / Free`, `Upgrade` CTA), `Powered by APPSCONNECT` footer, upgrade growth banner, underline tab bar (`All workflows`, `Submitted workflows`), `Search by Workflow name` input, `+ Create` CTA, and horizontal workflow row cards with connector icon clusters, owner avatar, `View executions` button, active switch, and `⋮` menu.
- **Restraint:** Zero dark mode, zero purple gradients, zero glassmorphism, and compact enterprise control sizing (`22px` tag pills, `32px` filter controls, `36px` primary buttons).

---

## 3. Screen Descriptions

### Screen 1: Workflows List (`All workflows`)
- Preserves the horizontal card-row architecture of Appse AI while adding:
  - Leading multi-select checkboxes and a toolbar `Select` (all visible) checkbox.
  - Inline **Department** and **Process** tag chips positioned beneath workflow title/type metadata so they support scanning without displacing the workflow name or connector icons.
  - Filter & Grouping toolbar (`Department`, `Process`, `Workflow Type`, `Untagged`, `Views` presets, `Group: None / Department / Process`, `Sort: Last modified / Name`).
  - Contextual `BulkActionToolbar` that appears when 1 or more rows are checked.

### Screen 2: Inline Tag Assignment (`InlineTagPopover`)
- Triggered by clicking any workflow's tag strip (`+ Add tag`, existing tag pills, `+` button) or selecting **Edit tags** inside the workflow `⋮` menu.
- Automatically detects viewport space and flips upward near the bottom of the screen.
- Displays currently assigned tags with quick `×` removal, an autofocused search bar, tags grouped under **Department** and **Process** with usage counts, immediate toggle saves with toast feedback, and inline tag creation with category + 8-color palette + duplicate/similar-tag checks.

### Screen 3: Bulk Tag Assignment (`BulkActionToolbar`)
- Appears above the list whenever `≥ 1` workflow is selected, showing exact selection count and skipping protected/read-only workflows with an explicit warning.
- **`Add Tags`:** Searchable, category-grouped picker showing partial-selection states (`Applied to all`, `2/3` indeterminate dash, or unselected) and a confirmation summary that preserves existing workflow tags. Includes an `Undo` action in the success toast.
- **`Remove Tags`:** Scopes exclusively to tags present on at least one editable selected workflow, displays affected counts and confirmation copy, and detaches only chosen tags without altering workflows.

### Screen 4: Tag Management (`TagManagerView`)
- Accessible from the `Manage Tags` tab in Workflows.
- Displays each tag's live badge preview, category (`Department` / `Process`), editable color swatch popover, description, and clickable workflow usage count (clicking jumps straight to `All workflows` filtered by that tag).
- Supports creating tags, editing/renaming/recoloring tags, **merging duplicate tags** (with automatic similarity detection such as `O2C` → `Order-to-Cash`), and deleting tags with an impact modal.

### Screen 5: Filtering and Grouping (`FilterBar` + `WorkflowsWorkspace`)
- Supports multi-tag filtering across `Department` and `Process`, combined with `Workflow Type` (`Approval`, `Sync`, `Alert`, `Automation`), `Untagged`, and keyword search (`name`, `type`, `tag`, or `connector`).
- Demonstrates the three core scenarios manually and via 1-click **Saved Filter Views**:
  1. `Department = Sales` → `Sales Approval`, `Order Sync`, `Quote-to-Order Sync`
  2. `Process = Order-to-Cash` → `Order Sync`, `Invoice Sync`, `Inventory Update`, `Shipping Alert`
  3. `Department = Finance` + `Workflow Type = Approval` → `Finance Approval`, `Expense Reimbursement Approval`
- Displays removable active filter chips, live `Showing X of Y` count, explicit boolean logic switcher (`Smart (AND across groups)`, `All selected (AND)`, `Any selected (OR)`), and `Clear filters`.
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
