"use client";

import type { GoalInput, GoalIntensity } from "@/types/goals";

interface GoalFormProps {
  initialGoal?: Partial<GoalInput>;
  onSubmit: (input: GoalInput) => void;
  isLoading?: boolean;
}

const INTENSITIES: GoalIntensity[] = ["easy", "balanced", "aggressive"];

export function GoalForm({ initialGoal, onSubmit, isLoading = false }: GoalFormProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const goalText = String(formData.get("goalText") ?? "").trim();

    if (!goalText) {
      return;
    }

    const targetRatingRaw = String(formData.get("targetRating") ?? "");
    const targetTopicRaw = String(formData.get("targetTopic") ?? "").trim();

    onSubmit({
      goalText,
      targetRating: targetRatingRaw ? Number(targetRatingRaw) : undefined,
      targetTopic: targetTopicRaw || undefined,
      timeframeDays: Number(formData.get("timeframeDays") ?? 30),
      dailyMinutes: Number(formData.get("dailyMinutes") ?? 60),
      intensity: String(formData.get("intensity") ?? "balanced") as GoalIntensity,
    });
  }

  return (
    <form className="surface rounded-lg p-5" onSubmit={handleSubmit}>
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.18em] text-amber-200">Roadmap forge</p>
        <h2 className="mt-1 text-lg font-semibold text-white">Goal Planner</h2>
        <p className="mt-1 text-sm text-slate-400">
          Convert a competitive programming goal into weekly practice.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="md:col-span-2">
          <span className="text-sm text-slate-300">Goal</span>
          <input
            required
            name="goalText"
            defaultValue={initialGoal?.goalText ?? ""}
            placeholder="Reach Specialist, improve DP, solve 100 problems..."
            className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          />
        </label>
        <label>
          <span className="text-sm text-slate-300">Target rating</span>
          <input
            name="targetRating"
            type="number"
            min={800}
            max={4000}
            defaultValue={initialGoal?.targetRating ?? ""}
            className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          />
        </label>
        <label>
          <span className="text-sm text-slate-300">Target topic</span>
          <input
            name="targetTopic"
            defaultValue={initialGoal?.targetTopic ?? ""}
            placeholder="dp, graphs, math"
            className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          />
        </label>
        <label>
          <span className="text-sm text-slate-300">Timeframe</span>
          <select
            name="timeframeDays"
            defaultValue={initialGoal?.timeframeDays ?? 30}
            className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          >
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={60}>60 days</option>
            <option value={90}>90 days</option>
            <option value={180}>6 months</option>
          </select>
        </label>
        <label>
          <span className="text-sm text-slate-300">Daily available time</span>
          <select
            name="dailyMinutes"
            defaultValue={initialGoal?.dailyMinutes ?? 60}
            className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white outline-none ring-sky-300/25 focus:ring-4"
          >
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>60 minutes</option>
            <option value={90}>90 minutes</option>
            <option value={120}>2 hours</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {INTENSITIES.map((intensity) => (
          <label key={intensity} className="cursor-pointer">
            <input
              className="peer sr-only"
              name="intensity"
              type="radio"
              value={intensity}
              defaultChecked={(initialGoal?.intensity ?? "balanced") === intensity}
            />
            <span className="block rounded-md border border-slate-800 px-3 py-2 text-sm capitalize text-slate-300 peer-checked:border-sky-300 peer-checked:bg-sky-300/10 peer-checked:text-sky-100">
              {intensity}
            </span>
          </label>
        ))}
      </div>
      <button
        className="mt-5 rounded-lg bg-sky-300 px-4 py-2 font-semibold text-slate-950 hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? "Generating..." : "Generate plan"}
      </button>
    </form>
  );
}
