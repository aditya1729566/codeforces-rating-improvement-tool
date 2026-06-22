"use client";

import { useEffect, useMemo, useState } from "react";
import { GoalForm } from "@/components/GoalForm";
import { GoalPlan } from "@/components/GoalPlan";
import { buildGoalPlan } from "@/lib/goalPlanner";
import { STORAGE_KEYS, readJson, readString, saveGoalPlan, toggleStoredKey, writeString } from "@/lib/storage";
import type { AnalysisResult, RecommendationBuckets, RecommendedProblem } from "@/types/analysis";
import type { NormalizedProfile } from "@/types/codeforces";
import type { GoalInput, GoalPlan as GoalPlanType } from "@/types/goals";

interface DashboardPayload {
  profile: NormalizedProfile;
  analysis: AnalysisResult;
  recommendations: RecommendationBuckets;
}

export function GoalsClient() {
  const [handle, setHandle] = useState("");
  const [payload, setPayload] = useState<DashboardPayload | null>(null);
  const [plan, setPlan] = useState<GoalPlanType | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryHandle = params.get("handle");
    const storedHandle = queryHandle || readString(STORAGE_KEYS.lastHandle);
    const storedPlan = readJson<GoalPlanType | null>(STORAGE_KEYS.generatedPlan, null);

    setHandle(storedHandle);
    setPlan(storedPlan);
    setCompletedTasks(new Set(readJson<string[]>(STORAGE_KEYS.completedTasks, [])));

    if (storedHandle) {
      loadHandle(storedHandle);
    }
  }, []);

  const recommendations = useMemo<RecommendedProblem[]>(() => {
    if (!payload) {
      return plan?.recommendedProblems ?? [];
    }

    return [
      ...payload.recommendations.warmup,
      ...payload.recommendations.practice,
      ...payload.recommendations.stretch,
    ];
  }, [payload, plan]);

  async function loadHandle(nextHandle: string) {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/codeforces/${encodeURIComponent(nextHandle)}`);
      const data = (await response.json()) as DashboardPayload | { error: string };

      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Could not fetch Codeforces data. Try again later.");
      }

      setPayload(data);
      writeString(STORAGE_KEYS.lastHandle, nextHandle);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not fetch Codeforces data. Try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  function submitHandle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanHandle = handle.trim();
    if (cleanHandle) {
      loadHandle(cleanHandle);
    }
  }

  function generatePlan(input: GoalInput) {
    if (!input.goalText.trim()) {
      setError("Enter a goal before generating a plan.");
      return;
    }

    const nextPlan = buildGoalPlan({
      input,
      currentRating: payload?.profile.rating ?? null,
      analysis: payload?.analysis ?? null,
      recommendations,
    });

    setPlan(nextPlan);
    setMessage("Plan generated.");
  }

  function toggleTask(key: string) {
    setCompletedTasks(new Set(toggleStoredKey(STORAGE_KEYS.completedTasks, key)));
  }

  async function copyPlan() {
    if (!plan) {
      return;
    }

    await navigator.clipboard.writeText(formatPlan(plan));
    setMessage("Plan copied.");
  }

  function savePlan() {
    if (!plan) {
      return;
    }

    saveGoalPlan(plan);
    setMessage("Plan saved locally.");
  }

  return (
    <div className="space-y-6">
      <section className="surface rounded-lg p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-sky-300">Planning context</p>
        <h2 className="mt-1 text-lg font-semibold text-white">Coach Context</h2>
        <p className="mt-1 text-sm text-slate-400">
          Use your latest dashboard analysis to shape the goal plan.
        </p>
        <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={submitHandle}>
          <input
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="Codeforces handle"
            className="min-h-11 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 text-white outline-none ring-sky-300/25 focus:ring-4"
          />
          <button className="rounded-lg border border-slate-800 px-4 py-2 text-slate-200 hover:bg-slate-800" type="submit" disabled={isLoading}>
            {isLoading ? "Loading..." : "Load handle"}
          </button>
        </form>
        {payload && (
          <p className="mt-3 text-sm text-emerald-200">
            Loaded {payload.profile.handle}: {payload.profile.rating ?? "unrated"}, {payload.profile.totalSolved} solved.
          </p>
        )}
        {error && <p className="mt-3 text-sm text-rose-200">{error}</p>}
        {message && <p className="mt-3 text-sm text-teal-200">{message}</p>}
      </section>

      <GoalForm initialGoal={plan?.input} onSubmit={generatePlan} isLoading={isLoading} />

      {plan ? (
        <GoalPlan
          plan={plan}
          completedTasks={completedTasks}
          onToggleTask={toggleTask}
          onCopy={copyPlan}
          onSave={savePlan}
        />
      ) : (
        <div className="surface rounded-lg p-6 text-slate-400">
          Generate a plan to see weekly work, daily tasks, revision days, contest practice, and recommended problems.
        </div>
      )}
    </div>
  );
}

function formatPlan(plan: GoalPlanType): string {
  const weeks = plan.weeklyRoadmap
    .map(
      (week) =>
        `Week ${week.week}: ${week.title}\nFocus: ${week.focus.join(", ")}\nTasks:\n${week.tasks.map((task) => `- ${task}`).join("\n")}`,
    )
    .join("\n\n");

  return `${plan.input.goalText}\n\n${plan.summary}\n\nReality check: ${plan.realityCheck}\n\n${weeks}\n\nMilestones:\n${plan.milestones.map((item) => `- ${item}`).join("\n")}`;
}
