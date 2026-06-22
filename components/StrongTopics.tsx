import type { TopicInsight } from "@/types/analysis";
import { TopicRow } from "./WeakTopics";

interface StrongTopicsProps {
  topics: TopicInsight[];
}

export function StrongTopics({ topics }: StrongTopicsProps) {
  return (
    <section className="surface rounded-lg p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">Carry picks</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Strong Topics</h2>
        </div>
        <span className="rounded-md border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">
          Stable
        </span>
      </div>
      {topics.length === 0 ? (
        <p className="text-sm text-slate-400">Solve more tagged problems to build a strength profile.</p>
      ) : (
        <div className="space-y-3">
          {topics.map((topic) => (
            <TopicRow key={topic.tag} topic={topic} tone="strong" />
          ))}
        </div>
      )}
    </section>
  );
}
