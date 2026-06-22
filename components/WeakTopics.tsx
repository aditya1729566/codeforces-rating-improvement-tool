import type { TopicInsight } from "@/types/analysis";

interface WeakTopicsProps {
  topics: TopicInsight[];
  avoided: TopicInsight[];
}

export function WeakTopics({ topics, avoided }: WeakTopicsProps) {
  return (
    <section className="surface rounded-lg p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-rose-200">Leak report</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Weak Topics</h2>
        </div>
        <span className="rounded-md border border-rose-300/30 bg-rose-400/10 px-3 py-1 text-xs font-medium text-rose-200">
          Patch list
        </span>
      </div>
      {topics.length === 0 ? (
        <p className="text-sm text-slate-400">Not enough submissions to isolate weak topics yet.</p>
      ) : (
        <div className="space-y-3">
          {topics.map((topic) => (
            <TopicRow key={topic.tag} topic={topic} tone="weak" />
          ))}
        </div>
      )}
      {avoided.length > 0 && (
        <div className="mt-5 border-t border-slate-800/70 pt-4">
          <p className="mb-3 text-sm font-medium text-slate-300">Avoided core topics</p>
          <div className="flex flex-wrap gap-2">
            {avoided.map((topic) => (
              <span key={topic.tag} className="rounded-md border border-slate-800 bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                {topic.tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function TopicRow({
  topic,
  tone,
}: {
  topic: TopicInsight;
  tone: "weak" | "strong";
}) {
  const barColor = tone === "weak" ? "bg-rose-300" : "bg-emerald-300";
  const badgeColor = tone === "weak" ? "text-rose-200 bg-rose-400/10 border-rose-300/25" : "text-emerald-200 bg-emerald-400/10 border-emerald-300/25";

  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-950/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-white">{topic.tag}</h3>
        <div className="flex gap-2 text-xs text-slate-300">
          <span className={`rounded-md border px-2 py-0.5 ${badgeColor}`}>{topic.solvedCount} solved</span>
          <span>{topic.failedCount} failed</span>
          <span>{topic.acceptanceRate}% AC</span>
        </div>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full ${barColor}`} style={{ width: `${Math.min(100, topic.acceptanceRate)}%` }} />
      </div>
      <p className="mt-2 text-sm text-slate-400">{topic.reason}</p>
    </div>
  );
}
