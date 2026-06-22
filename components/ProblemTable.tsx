import { BookmarkIcon, CheckCircleIcon } from "@heroicons/react/24/outline";
import { RatingPill, TopicTag } from "@/components/CodeforcesBadges";
import type { RecommendationBuckets, RecommendedProblem } from "@/types/analysis";

interface ProblemTableProps {
  buckets: RecommendationBuckets;
  bookmarked: Set<string>;
  completed: Set<string>;
  onToggleBookmark: (key: string) => void;
  onToggleCompleted: (key: string) => void;
}

const BUCKET_LABELS: Record<keyof RecommendationBuckets, string> = {
  warmup: "Warm-up",
  practice: "Practice",
  stretch: "Stretch",
};

export function ProblemTable({
  buckets,
  bookmarked,
  completed,
  onToggleBookmark,
  onToggleCompleted,
}: ProblemTableProps) {
  return (
    <section className="surface rounded-lg p-5">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.18em] text-sky-300">Next set</p>
        <h2 className="mt-1 text-lg font-semibold text-white">Recommended Problems</h2>
        <p className="mt-1 text-sm leading-6 text-slate-400">
          Unsolved rated problems near your range, biased toward the topics currently leaking points.
        </p>
      </div>
      <div className="space-y-6">
        {(Object.keys(buckets) as Array<keyof RecommendationBuckets>).map((bucketKey) => (
          <div key={bucketKey}>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">
              {BUCKET_LABELS[bucketKey]}
            </h3>
            <div className="overflow-x-auto rounded-lg border border-slate-800/80">
              <table className="min-w-full divide-y divide-slate-800/80 text-sm">
                <thead className="bg-slate-950/50 text-left text-xs uppercase tracking-[0.12em] text-slate-400">
                  <tr>
                    <th className="px-3 py-3">Problem</th>
                    <th className="px-3 py-3">Rating</th>
                    <th className="px-3 py-3">Tags</th>
                    <th className="px-3 py-3">Reason</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {buckets[bucketKey].map((problem) => (
                    <ProblemRow
                      key={problem.key}
                      problem={problem}
                      isBookmarked={bookmarked.has(problem.key)}
                      isCompleted={completed.has(problem.key)}
                      onToggleBookmark={onToggleBookmark}
                      onToggleCompleted={onToggleCompleted}
                    />
                  ))}
                  {buckets[bucketKey].length === 0 && (
                    <tr>
                      <td className="px-3 py-4 text-slate-400" colSpan={5}>
                        No matching unsolved rated problems found for this bucket. This can happen for elite handles near the top of the public problemset.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProblemRow({
  problem,
  isBookmarked,
  isCompleted,
  onToggleBookmark,
  onToggleCompleted,
}: {
  problem: RecommendedProblem;
  isBookmarked: boolean;
  isCompleted: boolean;
  onToggleBookmark: (key: string) => void;
  onToggleCompleted: (key: string) => void;
}) {
  return (
    <tr className={isCompleted ? "bg-emerald-400/10" : "bg-slate-950/25"}>
      <td className="max-w-xs px-3 py-3">
        <a className="font-medium text-white hover:text-sky-200" href={problem.link} target="_blank" rel="noreferrer">
          {problem.contestId}{problem.index}. {problem.name}
        </a>
      </td>
      <td className="px-3 py-3">
        <RatingPill rating={problem.rating} />
      </td>
      <td className="px-3 py-3">
        <div className="flex max-w-sm flex-wrap gap-1.5">
          {problem.tags.slice(0, 4).map((tag) => (
            <TopicTag key={tag} tag={tag} />
          ))}
        </div>
      </td>
      <td className="max-w-sm px-3 py-3 text-slate-400">{problem.reason}</td>
      <td className="px-3 py-3">
        <div className="flex justify-end gap-2">
          <button
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark problem"}
            className={`rounded-md border p-2 transition ${isBookmarked ? "border-amber-300 bg-amber-300/10 text-amber-200" : "border-slate-800 text-slate-300 hover:border-amber-300/50"}`}
            type="button"
            onClick={() => onToggleBookmark(problem.key)}
          >
            <BookmarkIcon className="h-4 w-4" />
          </button>
          <button
            aria-label={isCompleted ? "Mark incomplete" : "Mark completed"}
            className={`rounded-md border p-2 transition ${isCompleted ? "border-emerald-300 bg-emerald-300/10 text-emerald-200" : "border-slate-800 text-slate-300 hover:border-emerald-300/50"}`}
            type="button"
            onClick={() => onToggleCompleted(problem.key)}
          >
            <CheckCircleIcon className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
