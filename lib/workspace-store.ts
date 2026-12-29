"use client";

import { useSyncExternalStore } from "react";
import { INITIAL_TAGS, INITIAL_WORKFLOWS } from "@/data/seed";
import type { Tag, Workflow } from "@/types/workflow";

export interface WorkspaceDataState {
  workflows: Workflow[];
  tags: Tag[];
}

const STORAGE_KEY = "appse_ai_workflow_tags_v2";

const SERVER_SNAPSHOT: WorkspaceDataState = {
  workflows: INITIAL_WORKFLOWS,
  tags: INITIAL_TAGS,
};

let clientState: WorkspaceDataState | null = null;
const listeners = new Set<() => void>();

function readInitialClientState(): WorkspaceDataState {
  if (clientState) return clientState;
  if (typeof window === "undefined") return SERVER_SNAPSHOT;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceDataState>;
      if (
        Array.isArray(parsed.workflows) &&
        parsed.workflows.length > 0 &&
        Array.isArray(parsed.tags)
      ) {
        clientState = {
          workflows: parsed.workflows,
          tags: parsed.tags,
        };
        return clientState;
      }
    }
  } catch {
    // Ignore malformed storage and fall back to seed
  }

  clientState = SERVER_SNAPSHOT;
  return clientState;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeWorkspace(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getWorkspaceSnapshot(): WorkspaceDataState {
  return readInitialClientState();
}

export function getWorkspaceServerSnapshot(): WorkspaceDataState {
  return SERVER_SNAPSHOT;
}

export function updateWorkspaceState(
  updater: (prev: WorkspaceDataState) => WorkspaceDataState
) {
  const prev = readInitialClientState();
  const next = updater(prev);
  clientState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  emitChange();
}

export function resetWorkspaceState() {
  clientState = SERVER_SNAPSHOT;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  emitChange();
}

export function useWorkspaceStore() {
  return useSyncExternalStore(
    subscribeWorkspace,
    getWorkspaceSnapshot,
    getWorkspaceServerSnapshot
  );
}
