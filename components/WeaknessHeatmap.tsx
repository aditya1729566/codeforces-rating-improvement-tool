import type { TopicInsight } from "@/types/analysis";

interface WeaknessHeatmapProps {
  topics: TopicInsight[];
}

export function WeaknessHeatmap({ topics }: WeaknessHeatmapProps) {
  const cells = topics.slice(0, 12);

  return (
    <section className="surface rounded-lg p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-rose-200">Weakness heatmap</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Where attempts are bleeding</h2>
        </div>
        <span className="rounded-md border border-slate-800 bg-slate-950/50 px-2 py-1 text-xs text-slate-400">
          failed + low AC
        </span>
      </div>
      {cells.length === 0 ? (
        <p className="text-sm text-slate-400">No heatmap yet. More submissions will make the signal useful.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {cells.map((topic) => {
            const heat = heatClass(topic.failedCount, topic.acceptanceRate);
            return (
              <div key={topic.tag} className={`rounded-lg border p-3 ${heat}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-white">{topic.tag}</p>
                  <span className="text-xs text-slate-300">{topic.acceptanceRate}%</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full bg-slate-950/50" style={{ width: `${Math.min(100, topic.failedCount * 8)}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-300">{topic.failedCount} failed signals</p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function heatClass(failedCount: number, acceptanceRate: number): string {
  if (failedCount >= 12 || acceptanceRate < 30) {
    return "border-red-400/35 bg-red-500/15";
  }

  if (failedCount >= 6 || acceptanceRate < 45) {
    return "border-amber-300/35 bg-amber-400/12";
  }

  return "border-sky-300/25 bg-sky-400/10";
}
