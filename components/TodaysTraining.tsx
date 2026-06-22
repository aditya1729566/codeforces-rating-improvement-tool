import { RatingPill, TopicTag } from "@/components/CodeforcesBadges";
import type { RecommendationBuckets, RecommendedProblem, TopicInsight } from "@/types/analysis";

interface TodaysTrainingProps {
  weakTopics: TopicInsight[];
  recommendations: RecommendationBuckets;
}

export function TodaysTraining({ weakTopics, recommendations }: TodaysTrainingProps) {
  const plan = buildTrainingItems(weakTopics, recommendations);

  return (
    <section className="surface rounded-lg p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">Today&apos;s Training</p>
          <h2 className="mt-1 text-lg font-semibold text-white">A focused 90-minute block</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {weakTopics.slice(0, 3).map((topic) => (
            <TopicTag key={topic.tag} tag={topic.tag} />
          ))}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {plan.map((item) => (
          <div key={item.label} className="rounded-lg border border-slate-800/80 bg-slate-950/45 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{item.label}</p>
              {item.problem && <RatingPill rating={item.problem.rating} />}
            </div>
            <h3 className="text-sm font-semibold text-white">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function buildTrainingItems(weakTopics: TopicInsight[], recommendations: RecommendationBuckets) {
  const topic = weakTopics[0]?.tag ?? "implementation";
  const warmup = recommendations.warmup[0];
  const practice = recommendations.practice[0];
  const stretch = recommendations.stretch[0];

  return [
    {
      label: "Warm-up",
      title: warmup ? warmup.name : `One easier ${topic} problem`,
      detail: warmup ? warmup.reason : "Start below comfort range to build momentum.",
      problem: warmup,
    },
    {
      label: "Main set",
      title: practice ? practice.name : `Two practice problems tagged ${topic}`,
      detail: practice ? practice.reason : "Spend the main block on your highest-signal weak topic.",
      problem: practice,
    },
    {
      label: "Upsolve",
      title: stretch ? stretch.name : "Review the first wrong turn",
      detail: stretch ? stretch.reason : "Write down the missing observation before adding more volume.",
      problem: stretch,
    },
  ] satisfies Array<{
    label: string;
    title: string;
    detail: string;
    problem?: RecommendedProblem;
  }>;
}
