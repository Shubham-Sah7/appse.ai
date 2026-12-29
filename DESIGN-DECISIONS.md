# Design Decisions — Appse AI Workflow Tags

This document explains the reasoning behind the key UX, information-architecture, and UI engineering choices made for the Workflow Tagging experience in Appse AI.

---

## 1. Two Fixed Tag Categories + Existing Workflow Type Attribute

**Choice:** Structure tags into two explicit categories—**Department** (`Sales`, `HR`, `Finance`, `Operations`, etc.) and **Process** (`Order-to-Cash`, `Procure-to-Pay`, `Employee Onboarding`, etc.)—while keeping **Workflow Type** (`Approval`, `Sync`, `Alert`, `Automation`) as an intrinsic property of each workflow.

**Why:**
- The user problem spans two orthogonal axes: *who owns it* (Department) and *what end-to-end business flow it participates in* (Process).
- Keeping `Workflow Type` as a structured property rather than a third free-form tag category prevents tag clutter (`Approval`, `Sync`) while enabling combined queries like `Department = Finance AND Workflow Type = Approval`.
- Alternatives considered:
  - *Flat uncategorized tags:* Quickly devolves into inconsistent labels (`sales`, `Sales-Team`, `O2C`) and makes grouped filtering impossible.
  - *Nested folders:* Fails when one workflow belongs to both a Department (`Finance`) and a Process (`Order-to-Cash`) simultaneously.

---

## 2. Preserving Appse AI's Row Card Hierarchy

**Choice:** Keep the existing horizontal row card. On wide screens tags sit in their own column beside the workflow name. On smaller screens they move beneath it.

**Why:**
- The product's rows are compact. A third line of tags made each row about 100px tall, so fewer workflows fitted on screen.
- Tags start at the same position in every row, so people can scan down the column.
- The avatar, `View executions`, toggle and menu stay where users already expect them.

---

## 3. Non-Color Visual Differentiation for Categories

**Choice:** Pair each tag's color fill with a compact `10px` category icon (`Building2` for Department, `GitBranch` for Process) plus tooltip and category-grouped dropdowns.

**Why:**
- Accessibility standards require never relying on color alone to communicate meaning.
- Users scanning a workflow with multiple tags can tell Department tags apart from Process tags even before reading, and colorblind users retain full category clarity.
- A restrained 8-color enterprise palette (soft tinted backgrounds + crisp 1px borders + high-contrast dark text) keeps visual noise minimal compared to saturated badge walls.

---

## 4. Inline Immediate Save vs. Bulk Staged Confirmation

**Choice:**
- **Single-workflow inline assignment** saves immediately on click/toggle with toast feedback.
- **Bulk assignment (`Add Tags` / `Remove Tags`)** stages selections inside a contextual toolbar popover, previews the exact affected workflow count, requires an explicit confirmation click (`Apply Tags` / `Remove Selected`), and includes an `Undo` action in the success toast.

**Why:**
- Inline tagging happens frequently while organizing individual workflows—requiring a "Save" click per row creates unnecessary friction.
- Bulk tagging affects multiple workflows at once (including partially tagged selections). Showing indeterminate states (`2/3` selected) and an explicit confirmation summary prevents accidental tag overwrites, and merging instead of replacing guarantees existing workflow tags are never lost.

---

## 5. Smart Faceted Filtering with Transparent Boolean Controls

**Choice:** Default multi-filter matching to **Faceted logic** (`OR` within the same category, `AND` across `Department`, `Process`, and `Workflow Type`), and expose a visible `Match` switcher (`Smart`, `All selected (AND)`, `Any selected (OR)`) whenever 2+ filter units are active.

**Why:**
- If a user picks `Department = Sales` and `Department = HR`, they almost always mean *"workflows for Sales OR HR"*—strict `AND` would yield 0 results for single-department workflows.
- Conversely, if they pick `Department = Finance` and `Workflow Type = Approval`, or `Department = Sales` and `Process = Order-to-Cash`, they mean *"intersection (`AND`)"*.
- Faceted matching satisfies both mental models automatically on first click, while the `Match` selector supports strict `AND` queries (e.g., finding a workflow tagged with two different Processes).

---

## 6. +N Tag Overflow Handling (`MAX_VISIBLE_TAGS = 3`)

**Choice:** Cap inline tag rendering on a workflow card at 3 tags (prioritizing Department tags first, then Process tags) and collapse remaining tags into a clickable `+N` pill (demonstrated on `Global ERP Master Orchestration` with 9 tags → 3 visible + `+6`).

**Why:**
- Workflows with 8+ tags would otherwise wrap across 2–3 lines, inflating row height and breaking visual rhythm across the list.
- Making `+N` interactive (opening a category-grouped popover with `×` removal and an `Edit tags` shortcut) ensures collapsed tags remain inspectable and editable in place without navigating away.

---

## 7. Dedicated Tag Manager Inside the Workflows Section

**Choice:** Expose **Manage Tags** as a third tab in the Workflows tab bar (`All workflows`, `Submitted workflows`, `Manage Tags`). A second button in the toolbar was removed because it repeated the tab.

**Why:**
- Placing Tag Management inside Workflows avoids adding a separate top-level sidebar route (preserving Appse AI's clean 4-item navigation) while keeping taxonomy maintenance one click away from workflow organization.
- Making each tag's workflow count clickable jumps directly back to `All workflows` pre-filtered to that tag, closing the loop between upkeep and discovery.

---

## 8. Duplicate Prevention & Non-Destructive Governance

**Choice:**
- Exact case-insensitive/trimmed duplicates are blocked in both Inline Creation and the Tag Manager modal with a 1-click **"Apply existing"** or **"Merge instead"** recovery path.
- Near-duplicates and common enterprise abbreviations (e.g., `"O2C"` vs `"Order-to-Cash"`, `"order to cash"` vs `"Order-to-Cash"`) trigger a non-blocking similarity warning in creation/edit flows and surface a `"Similar to ..."` merge hint in the Tag Manager.
- Deleting a tag shows a confirmation modal listing affected workflows and explicitly guarantees that **associated workflows are never deleted**.

**Why:**
- Duplicate tags (`O2C` alongside `Order-to-Cash`) silently break process-level filtering because half the team tags `O2C` and the other half filters `Order-to-Cash`.
- Providing an in-context merge tool makes cleaning up legacy tag sprawl low-risk and lossless.

---

## 9. Verifiable Permission & Edge-Case States

**Choice:** Include both a per-workflow `Protected` lock (`SOX Compliance Ledger Sync`) and a workspace role switcher (`Admin`, `Editor`, `Viewer`) in the sidebar account card.

**Why:**
- Enterprise accounts separate builders (`Editor`) from governance owners (`Admin`) and stakeholders (`Viewer`).
- Making permissions directly testable in the prototype ensures reviewers can verify lock indicators, disabled bulk actions, partial-skip warnings (when a selection mixes editable and protected workflows), and explanatory feedback without hardcoding dead states.

---

## 10. Quiet, Flat Surfaces

**Choice:** Cards and buttons use borders without shadows. Only menus and dialogs, which float above the page, have a soft shadow. Success messages and the delete dialog follow the product's existing patterns.

**Why:**
- Colour and depth are reserved for things that need attention, so tags stay easy to scan.
- Reusing familiar patterns means users have less to learn.

---

## 11. Tagging Does Not Change "Last Modified"

**Choice:** Adding or removing a tag leaves the workflow's modified date alone.

**Why:**
- A tag is a label and does not change what the workflow does.
- Otherwise every tagged workflow would jump to the top of the list, and bulk tagging would hide which workflows were really edited.

---

## 12. UX Review Refinements (Dropdown Ergonomics, Sticky Bulk Bar & Governance)

**Choices:**
- **Sticky Bulk Bar + Inline Creation:** The bulk bar sticks to the top of the viewport (`sticky top-3`) when rows are checked, and `Add Tags` allows creating and staging a new tag without losing the active multi-row selection.
- **Keyboard Navigation & Direct Filter Links:** `InlineTagPopover` supports `↑`/`↓`/`Enter`/`Esc`, while `Department` and `Process` filter dropdowns autofocus search and include direct `Manage tags` links.
- **Destructive Delete Affordance & Duplicate Alerting:** `DeleteTagModal` pairs a red destructive confirm button (`#DC2626`) with an explicit non-destructive reassurance callout so destructive taxonomy actions stand out from neutral saves, while `TagManagerView` surfaces a top duplicate-pair alert banner alongside per-row merge hints.
- **Plain-Language Boolean Labels:** Renamed filter match options from technical phrasing to `All groups (AND)`, `Every tag (Strict AND)`, and `Any tag (OR)`.

**Why:**
- Enterprise users frequently tag rows down a scrolled list, filter via keyboard, and clean up duplicate abbreviations (`O2C` vs `Order-to-Cash`); removing small friction points in these loops makes tagging effortless without adding extra chrome.

---

## 13. Presentation Polish & Visual Restraint

**Choices:**
- Unified button/input corner radii (`6px` `rounded-md` on controls, `8px` `rounded-lg` on cards/modals), page title typography (`22px font-semibold`), and `Esc` closing behavior across every modal and menu (`WorkflowRow` overflow, `FilterBar`, `InlineTagPopover`, `Help`, `Upgrade`, and tag modals).
- Streamlined the growth banner by removing redundant inner icon chrome while keeping the core Appse AI callout faithful to the product screenshots.

**Why:**
- Consistent micro-details across every route (`Workflows`, `Home`, `Credentials`, `Notifications`) ensure the prototype feels like an integrated, shipping extension of Appse AI rather than a disconnected assignment overlay.

---

## 14. Prototype / Case Study Switcher

**Update:** the bar is now hidden. Each view is opened by its own address.

**Choices:**
- A dark bar above the app switches between the prototype (`/`) and the case study (`/case-study`).
- The case study uses the brief's brand fonts (Funnel Display and Plus Jakarta Sans). The prototype keeps the product's own font, Inter.
- `SLS` now triggers the similar-tag warning for `Sales`, because the brief names it as an example.

**Why:**
- The bar must not look like part of appse ai, or reviewers could mistake it for a proposed feature.
- Switching views keeps the prototype's filters and selection, so a reviewer can read a decision and go back to the same place.
