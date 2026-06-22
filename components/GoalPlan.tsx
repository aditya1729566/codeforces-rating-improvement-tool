"use client";

import type { GoalPlan as GoalPlanType } from "@/types/goals";

interface GoalPlanProps {
  plan: GoalPlanType;
  completedTasks: Set<string>;
  onToggleTask: (key: string) => void;
  onCopy: () => void;
  onSave: () => void;
}

export function GoalPlan({
  plan,
  completedTasks,
  onToggleTask,
  onCopy,
  onSave,
}: GoalPlanProps) {
  const accountContext = plan.accountContext ?? {
    currentRating: null,
    solvedCount: 0,
    focusTopics: [],
    comfortZone: null,
  };

  return (
    <section className="space-y-5">
      <div className="surface rounded-lg p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.16em] text-sky-300">{plan.type.replace("_", " ")}</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">{plan.input.goalText}</h2>
            <p className="mt-2 text-slate-300">{plan.summary}</p>
            <p className="mt-2 text-sm text-amber-200">{plan.realityCheck}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-4">
              <ContextChip label="Rating" value={accountContext.currentRating ?? "Unrated"} />
              <ContextChip label="Solved" value={accountContext.solvedCount} />
              <ContextChip label="Comfort" value={accountContext.comfortZone ?? "Learning"} />
              <ContextChip label="Focus" value={accountContext.focusTopics.slice(0, 2).join(", ") || "Mixed"} />
            </div>
          </div>
          <div className="flex gap-2">
            <button className="rounded-md border border-slate-800 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800" type="button" onClick={onCopy}>
              Copy
            </button>
            <button className="rounded-md bg-sky-300 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-200" type="button" onClick={onSave}>
              Save
            </button>
          </div>
        </div>
        {plan.warnings.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-300/35 bg-amber-400/10 p-3 text-sm text-amber-800">
            {plan.warnings.join(" ")}
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-4">
          {plan.weeklyRoadmap.map((week) => (
            <div key={week.week} className="surface rounded-lg p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-white">{week.title}</h3>
                <span className="rounded-md border border-amber-300/35 bg-amber-400/10 px-3 py-1 text-xs text-amber-200">
                  {week.problemTarget} problems
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {week.focus.map((topic) => (
                  <span key={topic} className="rounded-md border border-sky-300/35 bg-sky-400/10 px-2 py-1 text-xs text-sky-200">
                    {topic}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {week.tasks.map((task, index) => {
                  const key = `${plan.id}:week-${week.week}:task-${index}`;
                  return (
                    <label key={key} className="flex items-start gap-3 rounded-md border border-slate-800 bg-slate-950/40 p-3 text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={completedTasks.has(key)}
                        onChange={() => onToggleTask(key)}
                        className="mt-1 h-4 w-4 rounded border-slate-800 bg-slate-950"
                      />
                      <span className={completedTasks.has(key) ? "text-slate-400 line-through" : ""}>{task}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <aside className="space-y-4">
          <InfoList title="Daily Template" items={plan.dailyTemplate} />
          <InfoList title="Milestones" items={plan.milestones} />
          <InfoList title="Revision Days" items={plan.revisionDays} />
          <InfoList title="Contest Practice" items={plan.contestPracticeDays} empty="No contest days required for this short goal." />
        </aside>
      </div>

      <div className="surface rounded-lg p-5">
        <h3 className="text-lg font-semibold text-white">Plan Problems</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {plan.recommendedProblems.map((problem) => (
            <a
              key={problem.key}
              href={problem.link}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-800 bg-slate-950/40 p-3 hover:border-sky-300/60"
            >
              <p className="text-sm font-medium text-white">{problem.name}</p>
              <p className="mt-1 text-xs text-slate-400">
                {problem.contestId}{problem.index} · {problem.rating}
              </p>
              <p className="mt-2 text-xs text-slate-300">{problem.reason}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContextChip({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-1 truncate text-sm font-bold text-white">{value}</p>
    </div>
  );
}

function InfoList({
  title,
  items,
  empty = "Nothing scheduled.",
}: {
  title: string;
  items: string[];
  empty?: string;
}) {
  return (
    <div className="surface rounded-lg p-5">
      <h3 className="font-semibold text-white">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          {items.map((item) => (
            <li key={item} className="rounded-md border border-slate-800 bg-slate-950/40 p-2">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
