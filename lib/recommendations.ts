import { problemKey } from "@/lib/analysis";
import type { RecommendationBuckets, RecommendedProblem } from "@/types/analysis";
import type { CodeforcesProblem } from "@/types/codeforces";

interface BuildRecommendationsInput {
  problems: CodeforcesProblem[];
  solvedProblemKeys: Set<string>;
  weakTags: string[];
  userRating: number | null;
  limitPerBucket?: number;
}

interface RatingRange {
  min: number;
  max: number;
}

const DEFAULT_LIMIT = 8;

export function buildRecommendations({
  problems,
  solvedProblemKeys,
  weakTags,
  userRating,
  limitPerBucket = DEFAULT_LIMIT,
}: BuildRecommendationsInput): RecommendationBuckets {
  const ranges = recommendationRanges(userRating);
  const usableProblems = problems.filter(
    (problem) =>
      problem.contestId !== undefined &&
      problem.rating !== undefined &&
      !solvedProblemKeys.has(problemKey(problem)),
  );

  return {
    warmup: selectProblems(usableProblems, ranges.warmup, weakTags, limitPerBucket),
    practice: selectProblems(usableProblems, ranges.practice, weakTags, limitPerBucket),
    stretch: selectProblems(usableProblems, ranges.stretch, weakTags, limitPerBucket),
  };
}

export function recommendationRanges(userRating: number | null): {
  warmup: RatingRange;
  practice: RatingRange;
  stretch: RatingRange;
} {
  if (userRating === null) {
    return {
      warmup: { min: 800, max: 900 },
      practice: { min: 1000, max: 1100 },
      stretch: { min: 1200, max: 1300 },
    };
  }

  return {
    warmup: { min: Math.max(800, userRating - 300), max: Math.max(800, userRating - 100) },
    practice: { min: Math.max(800, userRating - 100), max: userRating + 100 },
    stretch: { min: userRating + 100, max: userRating + 300 },
  };
}

function selectProblems(
  problems: CodeforcesProblem[],
  range: RatingRange,
  weakTags: string[],
  limit: number,
): RecommendedProblem[] {
  const weakSet = new Set(weakTags);
  const contestCounts = new Map<number, number>();

  return problems
    .filter(
      (problem) =>
        problem.contestId !== undefined &&
        problem.rating !== undefined &&
        problem.rating >= range.min &&
        problem.rating <= range.max,
    )
    .map((problem) => ({
      problem,
      score: scoreProblem(problem, weakSet, range),
    }))
    .sort((a, b) => b.score - a.score || (a.problem.rating ?? 0) - (b.problem.rating ?? 0))
    .filter(({ problem }) => {
      const contestId = problem.contestId;
      if (contestId === undefined) {
        return false;
      }

      const used = contestCounts.get(contestId) ?? 0;
      if (used >= 2) {
        return false;
      }

      contestCounts.set(contestId, used + 1);
      return true;
    })
    .slice(0, limit)
    .map(({ problem }) => toRecommendedProblem(problem, weakTags));
}

function scoreProblem(
  problem: CodeforcesProblem,
  weakTags: Set<string>,
  range: RatingRange,
): number {
  const matchingTags = problem.tags.filter((tag) => weakTags.has(tag)).length;
  const midpoint = (range.min + range.max) / 2;
  const ratingDistance = Math.abs((problem.rating ?? midpoint) - midpoint);

  return matchingTags * 20 - ratingDistance / 25 + problem.tags.length / 10;
}

function toRecommendedProblem(
  problem: CodeforcesProblem,
  weakTags: string[],
): RecommendedProblem {
  const contestId = problem.contestId ?? 0;
  const matchingWeakTags = problem.tags.filter((tag) => weakTags.includes(tag));
  const reason =
    matchingWeakTags.length > 0
      ? `Targets ${matchingWeakTags.slice(0, 3).join(", ")} from your weak areas.`
      : "Fits your current rating range and adds useful practice variety.";

  return {
    key: problemKey(problem),
    name: problem.name,
    contestId,
    index: problem.index,
    rating: problem.rating ?? 0,
    tags: problem.tags,
    link: `https://codeforces.com/problemset/problem/${contestId}/${problem.index}`,
    reason,
  };
}
