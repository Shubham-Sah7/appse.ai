export interface ColorToken {
  name: string;
  hex: string;
  use: string;
  /** "appse" values come from the public stylesheet of workflow.appse.ai. */
  source: "appse" | "added";
}

export const COLOR_GROUPS: { title: string; tokens: ColorToken[] }[] = [
  {
    title: "Action",
    tokens: [
      { name: "action", hex: "#4C5AFF", use: "Primary buttons, links, active items, focus", source: "appse" },
      { name: "action-hover", hex: "#124ACC", use: "Hover on primary buttons", source: "appse" },
      { name: "danger", hex: "#DC2626", use: "Delete buttons and delete text", source: "added" },
    ],
  },
  {
    title: "Text",
    tokens: [
      { name: "text", hex: "#0F172A", use: "Names, headings, values", source: "appse" },
      { name: "text-secondary", hex: "#334155", use: "Menu items and body text", source: "appse" },
      { name: "text-muted", hex: "#64748B", use: "Dates, run counts, help text", source: "appse" },
      { name: "text-hint", hex: "#94A3B8", use: "Placeholders and quiet icons only", source: "appse" },
    ],
  },
  {
    title: "Surface and border",
    tokens: [
      { name: "surface", hex: "#FFFFFF", use: "Workspace, rows, dialogs, menus", source: "appse" },
      { name: "surface-sidebar", hex: "#F1F5F9", use: "Sidebar, hover on icon buttons", source: "appse" },
      { name: "surface-subtle", hex: "#F8FAFC", use: "Table headers, dialog footers, menu hover", source: "appse" },
      { name: "surface-selected", hex: "#F8FAFF", use: "Selected workflow rows", source: "added" },
      { name: "border", hex: "#E4E8F0", use: "Rows and dividers", source: "added" },
      { name: "border-control", hex: "#DCE2EC", use: "Buttons, inputs, menus, dialogs", source: "added" },
      { name: "border-hover", hex: "#CBD5E1", use: "Hover on rows and controls", source: "appse" },
    ],
  },
  {
    title: "Feedback backgrounds",
    tokens: [
      { name: "success", hex: "#EAF7ED", use: "Success messages", source: "appse" },
      { name: "warning", hex: "#FFFCF2", use: "Restricted actions", source: "appse" },
      { name: "error", hex: "#FBECEC", use: "Errors", source: "appse" },
      { name: "info", hex: "#F2F8FF", use: "Neutral information", source: "appse" },
    ],
  },
];

export const TYPE_SCALE = [
  { name: "page-title", size: 22, weight: 600, sample: "Workflows", use: "One per screen" },
  { name: "dialog-title", size: 15, weight: 600, sample: "Delete “Finance” tag?", use: "Dialogs" },
  { name: "row-title", size: 14, weight: 500, sample: "Invoice Sync", use: "Workflow names" },
  { name: "control-large", size: 13, weight: 500, sample: "Create workflow", use: "36px buttons" },
  { name: "control", size: 12.5, weight: 500, sample: "View executions", use: "32px buttons, filters, menus" },
  { name: "detail", size: 12, weight: 400, sample: "Sync · Last modified 42 minutes ago", use: "Row details" },
  { name: "tag", size: 11.5, weight: 500, sample: "Order-to-Cash", use: "Tags" },
] as const;

export const RADII = [
  { name: "radius-control", value: 6, use: "Buttons, inputs, department tags" },
  { name: "radius-surface", value: 8, use: "Rows, menus, dialogs" },
  { name: "radius-pill", value: 9999, use: "Process tags, switches, photos" },
] as const;

export const SPACING = [
  { value: 6, use: "Between tags, icon to label" },
  { value: 8, use: "Between controls" },
  { value: 12, use: "Inside controls and rows" },
  { value: 16, use: "Row sides" },
  { value: 20, use: "Inside dialogs" },
] as const;

export const SHADOW = "0 4px 12px rgba(15, 23, 42, 0.06)";

export const TOKENS_CSS = [
  ":root {",
  ...COLOR_GROUPS.flatMap((g) => [`  /* ${g.title} */`, ...g.tokens.map((t) => `  --${t.name}: ${t.hex};`), ""]),
  "  /* Type: weight size family */",
  ...TYPE_SCALE.map((t) => `  --type-${t.name}: ${t.weight} ${t.size}px Inter, sans-serif;`),
  "",
  "  /* Shape */",
  ...RADII.map((r) => `  --${r.name}: ${r.value}px;`),
  `  --shadow-overlay: ${SHADOW};`,
  "",
  "  /* Spacing */",
  ...SPACING.map((s) => `  --space-${s.value}: ${s.value}px;`),
  "}",
].join("\n");
