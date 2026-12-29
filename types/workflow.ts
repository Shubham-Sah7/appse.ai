export type TagCategory = "Department" | "Process";

export type TagColorId =
  | "blue"
  | "indigo"
  | "emerald"
  | "amber"
  | "teal"
  | "rose"
  | "sky"
  | "slate";

export interface TagColorMeta {
  id: TagColorId;
  label: string;
  bg: string;
  border: string;
  text: string;
  dot: string;
  swatch: string;
}

export interface Tag {
  id: string;
  name: string;
  category: TagCategory;
  color: TagColorId;
  description?: string;
  createdAt: string;
}

export type WorkflowType = "Approval" | "Sync" | "Alert" | "Automation";

export type ConnectorKey =
  | "shopify"
  | "sap_b1"
  | "salesforce"
  | "netsuite"
  | "workday"
  | "teams"
  | "stripe"
  | "dynamics"
  | "amazon"
  | "prestashop"
  | "slack"
  | "webhook"
  | "schedule"
  | "s4hana"
  | "zoho"
  | "blank";

export interface WorkflowOwner {
  name: string;
  initials: string;
  bgColor: string;
}

export interface Workflow {
  id: string;
  name: string;
  workflowType: WorkflowType;
  connectors: ConnectorKey[];
  lastModified: string;
  executionsCount: number;
  lastRunStatus: "success" | "warning" | "idle";
  isActive: boolean;
  isSubmitted?: boolean;
  isProtected?: boolean;
  owner: WorkflowOwner;
  tagIds: string[];
}

export type UserRole = "Admin" | "Editor" | "Viewer";

export type FilterMatchMode = "faceted" | "all" | "any";

export type GroupByOption = "none" | "department" | "process";

export type SortOption = "modified" | "name-asc" | "name-desc";

export type WorkflowsTab = "all" | "submitted" | "tags";

export interface FilterState {
  search: string;
  tagIds: string[];
  workflowTypes: WorkflowType[];
  untaggedOnly: boolean;
  matchMode: FilterMatchMode;
  groupBy: GroupByOption;
  sortBy: SortOption;
}

export interface ToastMessage {
  id: string;
  variant: "success" | "info" | "warning" | "error";
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
