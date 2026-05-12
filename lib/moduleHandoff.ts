"use client";

import type { ToolId } from "@/lib/tools";

const HANDOFF_KEY = "cc-module-handoff-v1";

export type ModuleHandoffPayload = {
  sourceTool: ToolId;
  targetTool: ToolId;
  contextText: string;
  createdAt: string;
};

export function setModuleHandoff(payload: ModuleHandoffPayload) {
  localStorage.setItem(HANDOFF_KEY, JSON.stringify(payload));
}

export function getModuleHandoff(targetTool: ToolId): ModuleHandoffPayload | null {
  const raw = localStorage.getItem(HANDOFF_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ModuleHandoffPayload;
    if (parsed.targetTool !== targetTool) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearModuleHandoff() {
  localStorage.removeItem(HANDOFF_KEY);
}

