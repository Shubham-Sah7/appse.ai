import { TAG_COLORS } from "@/data/seed";
import type {
  ConnectorKey,
  FilterState,
  GroupByOption,
  Tag,
  TagCategory,
  TagColorId,
  Workflow,
  SortOption,
} from "@/types/workflow";

export const CONNECTOR_LABELS: Record<ConnectorKey, string> = {
  shopify: "Shopify",
  sap_b1: "SAP Business One",
  salesforce: "Salesforce",
  netsuite: "NetSuite",
  workday: "Workday",
  teams: "Microsoft Teams",
  stripe: "Stripe",
  dynamics: "Dynamics 365",
  amazon: "Amazon Seller Central",
  prestashop: "PrestaShop",
  slack: "Slack",
  webhook: "On Webhook",
  schedule: "On Schedule",
  s4hana: "SAP S/4HANA",
  zoho: "Zoho CRM",
  blank: "Unconfigured Node",
};

const TAG_SYNONYM_MAP: Record<string, string> = {
  o2c: "order to cash",
  "order to cash": "order to cash",
  p2p: "procure to pay",
  "procure to pay": "procure to pay",
  r2r: "record to report",
  "record to report": "record to report",
  l2c: "lead to cash",
  "lead to cash": "lead to cash",
  rtv: "return to vendor",
  "return to vendor": "return to vendor",
  "human resources": "hr",
  sls: "sales",
};

export function normalizeTagKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");
}

export function findExactDuplicateTag(
  name: string,
  tags: Tag[],
  excludeTagId?: string
): Tag | undefined {
  const target = name.trim().toLowerCase();
  if (!target) return undefined;
  return tags.find(
    (t) => t.id !== excludeTagId && t.name.trim().toLowerCase() === target
  );
}

export function findSimilarTag(
  name: string,
  tags: Tag[],
  excludeTagId?: string
): Tag | undefined {
  const normalized = normalizeTagKey(name);
  if (!normalized) return undefined;

  const exact = findExactDuplicateTag(name, tags, excludeTagId);
  if (exact) return exact;

  const canonicalInput = TAG_SYNONYM_MAP[normalized] ?? normalized;
  const singularInput =
    canonicalInput.length > 3 && canonicalInput.endsWith("s")
      ? canonicalInput.slice(0, -1)
      : canonicalInput;

  return tags.find((t) => {
    if (t.id === excludeTagId) return false;
    const normExisting = normalizeTagKey(t.name);
    const canonicalExisting = TAG_SYNONYM_MAP[normExisting] ?? normExisting;
    const singularExisting =
      canonicalExisting.length > 3 && canonicalExisting.endsWith("s")
        ? canonicalExisting.slice(0, -1)
        : canonicalExisting;

    return (
      normExisting === normalized ||
      canonicalExisting === canonicalInput ||
      (singularInput.length >= 4 && singularInput === singularExisting) ||
      (normalized.length >= 4 &&
        normExisting.replace(/\s/g, "") === normalized.replace(/\s/g, ""))
    );
  });
}

export interface DuplicatePair {
  source: Tag;
  target: Tag;
}

export function findPotentialDuplicatePairs(tags: Tag[]): DuplicatePair[] {
  const pairs: DuplicatePair[] = [];
  const seen = new Set<string>();

  for (const tag of tags) {
    const match = findSimilarTag(tag.name, tags, tag.id);
    if (!match) continue;
    const key = [tag.id, match.id].sort().join(":");
    if (seen.has(key)) continue;
    seen.add(key);

    // Prefer keeping the longer/canonical name as target (e.g. O2C -> Order-to-Cash)
    if (tag.name.length <= match.name.length) {
      pairs.push({ source: tag, target: match });
    } else {
      pairs.push({ source: match, target: tag });
    }
  }
  return pairs;
}

export function getTagColorMeta(color: TagColorId) {
  return TAG_COLORS[color] ?? TAG_COLORS.slate;
}

export function getTagUsageCounts(workflows: Workflow[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const wf of workflows) {
    for (const tagId of wf.tagIds) {
      counts[tagId] = (counts[tagId] ?? 0) + 1;
    }
  }
  return counts;
}

export function filterWorkflows(
  workflows: Workflow[],
  tags: Tag[],
  filters: FilterState
): Workflow[] {
  const tagMap = new Map(tags.map((t) => [t.id, t]));
  const query = filters.search.trim().toLowerCase();

  return workflows.filter((wf) => {
    // 1. Text search matches workflow name, type, assigned tags, or connectors
    if (query) {
      const nameMatch = wf.name.toLowerCase().includes(query);
      const typeMatch = wf.workflowType.toLowerCase().includes(query);
      const tagMatch = wf.tagIds.some((id) =>
        tagMap.get(id)?.name.toLowerCase().includes(query)
      );
      const connectorMatch = wf.connectors.some((c) =>
        CONNECTOR_LABELS[c]?.toLowerCase().includes(query)
      );
      if (!nameMatch && !typeMatch && !tagMatch && !connectorMatch) {
        return false;
      }
    }

    // 2. Untagged filter
    if (filters.untaggedOnly && wf.tagIds.length > 0) {
      return false;
    }

    // 3. Tag & workflow type filters
    const selectedTags = filters.tagIds
      .map((id) => tagMap.get(id))
      .filter((t): t is Tag => Boolean(t));
    const hasTagFilters = selectedTags.length > 0;
    const hasTypeFilters = filters.workflowTypes.length > 0;

    if (!hasTagFilters && !hasTypeFilters) {
      return true;
    }

    if (filters.matchMode === "any") {
      const matchesAnyTag = selectedTags.some((t) => wf.tagIds.includes(t.id));
      const matchesAnyType = filters.workflowTypes.includes(wf.workflowType);
      return matchesAnyTag || matchesAnyType;
    }

    if (filters.matchMode === "all") {
      const matchesAllTags =
        !hasTagFilters || selectedTags.every((t) => wf.tagIds.includes(t.id));
      const matchesType =
        !hasTypeFilters || filters.workflowTypes.includes(wf.workflowType);
      return matchesAllTags && matchesType;
    }

    // Default: "faceted" -> OR within each category (Department, Process, WorkflowType), AND across active categories
    const selectedDeptIds = selectedTags
      .filter((t) => t.category === "Department")
      .map((t) => t.id);
    const selectedProcIds = selectedTags
      .filter((t) => t.category === "Process")
      .map((t) => t.id);

    const deptMatch =
      selectedDeptIds.length === 0 ||
      selectedDeptIds.some((id) => wf.tagIds.includes(id));
    const procMatch =
      selectedProcIds.length === 0 ||
      selectedProcIds.some((id) => wf.tagIds.includes(id));
    const typeMatch =
      !hasTypeFilters || filters.workflowTypes.includes(wf.workflowType);

    return deptMatch && procMatch && typeMatch;
  });
}

export interface WorkflowGroup {
  key: string;
  label: string;
  tag?: Tag;
  workflows: Workflow[];
}

export function groupWorkflows(
  workflows: Workflow[],
  tags: Tag[],
  groupBy: GroupByOption
): WorkflowGroup[] {
  if (groupBy === "none") {
    return [{ key: "all", label: "All workflows", workflows }];
  }

  const targetCategory: TagCategory =
    groupBy === "department" ? "Department" : "Process";
  const categoryTags = tags
    .filter((t) => t.category === targetCategory)
    .sort((a, b) => a.name.localeCompare(b.name));

  const groups: WorkflowGroup[] = [];

  for (const tag of categoryTags) {
    const matching = workflows.filter((wf) => wf.tagIds.includes(tag.id));
    if (matching.length > 0) {
      groups.push({
        key: tag.id,
        label: tag.name,
        tag,
        workflows: matching,
      });
    }
  }

  const categoryTagIdSet = new Set(categoryTags.map((t) => t.id));
  const untaggedInCategory = workflows.filter(
    (wf) => !wf.tagIds.some((id) => categoryTagIdSet.has(id))
  );

  if (untaggedInCategory.length > 0) {
    groups.push({
      key: "untagged",
      label: `No ${targetCategory} tag`,
      workflows: untaggedInCategory,
    });
  }

  return groups;
}

export function sortTagsByCategoryAndName(tags: Tag[]): {
  department: Tag[];
  process: Tag[];
} {
  const department = tags
    .filter((t) => t.category === "Department")
    .sort((a, b) => a.name.localeCompare(b.name));
  const process = tags
    .filter((t) => t.category === "Process")
    .sort((a, b) => a.name.localeCompare(b.name));
  return { department, process };
}

const MINUTES: Record<string, number> = {
  minute: 1, hour: 60, day: 1440, week: 10080, month: 43200,
};

/** Turns "3 hours ago" into 180, so relative dates can be ordered. */
function minutesAgo(label: string): number {
  const match = /^(\d+) (minute|hour|day|week|month)/.exec(label);
  return match ? Number(match[1]) * MINUTES[match[2]] : 0;
}

export function sortWorkflows(workflows: Workflow[], sortBy: SortOption): Workflow[] {
  return [...workflows].sort((a, b) => {
    if (sortBy === "modified") return minutesAgo(a.lastModified) - minutesAgo(b.lastModified);
    const byName = a.name.localeCompare(b.name, undefined, { numeric: true });
    return sortBy === "name-asc" ? byName : -byName;
  });
}
