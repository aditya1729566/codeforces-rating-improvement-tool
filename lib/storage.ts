import type { GoalPlan } from "@/types/goals";

export const STORAGE_KEYS = {
  lastHandle: "cf:lastHandle",
  activeGoal: "cf:activeGoal",
  generatedPlan: "cf:generatedPlan",
  completedTasks: "cf:completedTasks",
  completedProblems: "cf:completedProblems",
  bookmarkedProblems: "cf:bookmarkedProblems",
  kanbanCards: "cf:kanbanCards",
} as const;

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readString(key: string): string {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(key) ?? "";
}

export function writeString(key: string, value: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, value);
}

export function toggleStoredKey(key: string, itemKey: string): string[] {
  const current = new Set(readJson<string[]>(key, []));

  if (current.has(itemKey)) {
    current.delete(itemKey);
  } else {
    current.add(itemKey);
  }

  const next = [...current];
  writeJson(key, next);
  return next;
}

export function saveGoalPlan(plan: GoalPlan): void {
  writeJson(STORAGE_KEYS.activeGoal, plan.input);
  writeJson(STORAGE_KEYS.generatedPlan, plan);
}
