const RANK_STYLES = [
  { test: /tourist|legendary/i, className: "border-red-300/40 bg-red-400/10 text-red-200" },
  { test: /international grandmaster|grandmaster/i, className: "border-red-300/40 bg-red-400/10 text-red-200" },
  { test: /master/i, className: "border-orange-300/40 bg-orange-400/10 text-orange-200" },
  { test: /expert/i, className: "border-blue-300/40 bg-blue-400/10 text-blue-200" },
  { test: /specialist/i, className: "border-cyan-300/40 bg-cyan-400/10 text-cyan-200" },
  { test: /pupil/i, className: "border-emerald-300/40 bg-emerald-400/10 text-emerald-200" },
  { test: /newbie/i, className: "border-slate-400/40 bg-slate-400/10 text-slate-200" },
];

const TOPIC_STYLES: Record<string, string> = {
  dp: "border-violet-300/35 bg-violet-400/10 text-violet-200",
  greedy: "border-emerald-300/35 bg-emerald-400/10 text-emerald-200",
  graphs: "border-sky-300/35 bg-sky-400/10 text-sky-200",
  "binary search": "border-amber-300/35 bg-amber-400/10 text-amber-200",
  math: "border-fuchsia-300/35 bg-fuchsia-400/10 text-fuchsia-200",
  implementation: "border-slate-700/35 bg-slate-300/10 text-slate-200",
  "data structures": "border-blue-300/35 bg-blue-400/10 text-blue-200",
  trees: "border-lime-300/35 bg-lime-400/10 text-lime-200",
};

export function RankBadge({ rank }: { rank: string }) {
  const style = RANK_STYLES.find((entry) => entry.test.test(rank))?.className ?? "border-slate-500/50 bg-slate-400/10 text-slate-200";

  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-bold capitalize ${style}`}>
      {rank}
    </span>
  );
}

export function RatingPill({ rating }: { rating: number | string | null | undefined }) {
  const numeric = typeof rating === "number" ? rating : null;
  const style =
    numeric === null
      ? "border-slate-500/50 bg-slate-400/10 text-slate-200"
      : numeric >= 3000
        ? "border-red-300/40 bg-red-400/10 text-red-200"
        : numeric >= 2400
          ? "border-orange-300/40 bg-orange-400/10 text-orange-200"
          : numeric >= 1900
            ? "border-violet-300/40 bg-violet-400/10 text-violet-200"
            : numeric >= 1600
              ? "border-blue-300/40 bg-blue-400/10 text-blue-200"
              : numeric >= 1200
                ? "border-cyan-300/40 bg-cyan-400/10 text-cyan-200"
                : "border-emerald-300/40 bg-emerald-400/10 text-emerald-200";

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-bold ${style}`}>
      {rating ?? "unrated"}
    </span>
  );
}

export function TopicTag({ tag }: { tag: string }) {
  const style = TOPIC_STYLES[tag] ?? "border-slate-800 bg-slate-900 text-slate-300";

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${style}`}>
      {tag}
    </span>
  );
}
