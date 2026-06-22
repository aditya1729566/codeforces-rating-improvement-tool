import type {
  CodeforcesProblem,
  CodeforcesSubmission,
  NormalizedProfile,
} from "@/types/codeforces";
import type {
  AnalysisResult,
  FailedPattern,
  RatingBand,
  TagStats,
  TopicInsight,
} from "@/types/analysis";

export const IMPORTANT_TOPICS = [
  "implementation",
  "math",
  "greedy",
  "dp",
  "graphs",
  "trees",
  "binary search",
  "brute force",
  "constructive algorithms",
  "number theory",
  "combinatorics",
  "data structures",
  "dfs and similar",
  "shortest paths",
  "strings",
  "bitmasks",
  "two pointers",
  "sortings",
];

const OK_VERDICT = "OK";

export function problemKey(problem: CodeforcesProblem): string {
  if (problem.contestId === undefined) {
    return `${problem.problemsetName ?? "problemset"}-${problem.index}-${problem.name}`;
  }

  return `${problem.contestId}-${problem.index}`;
}

export function buildProfile(
  user: {
    handle: string;
    rating?: number;
    maxRating?: number;
    rank?: string;
    maxRank?: string;
    avatar?: string;
    titlePhoto?: string;
  },
  ratingHistory: NormalizedProfile["ratingHistory"],
  submissions: CodeforcesSubmission[],
): NormalizedProfile {
  const solvedKeys = new Set(
    submissions
      .filter((submission) => submission.verdict === OK_VERDICT)
      .map((submission) => problemKey(submission.problem)),
  );

  return {
    handle: user.handle,
    rating: user.rating ?? null,
    maxRating: user.maxRating ?? null,
    rank: user.rank ?? "unrated",
    maxRank: user.maxRank ?? "unrated",
    avatar: user.avatar,
    titlePhoto: user.titlePhoto,
    totalSolved: solvedKeys.size,
    recentSubmissions: submissions.slice(0, 12),
    ratingHistory,
  };
}

export function analyzeSubmissions(
  submissions: CodeforcesSubmission[],
): AnalysisResult {
  const latest = submissions.slice(0, 1000);
  const acceptedByProblem = new Map<string, CodeforcesProblem>();
  const failedByTag = new Map<string, number>();
  const attemptedByTag = new Map<string, number>();
  const solvedByTag = new Map<string, number>();
  const failedVerdicts = new Map<string, number>();
  const failedRatings = new Map<number, number>();

  for (const submission of latest) {
    const key = problemKey(submission.problem);
    const tags = submission.problem.tags.length > 0 ? submission.problem.tags : ["untagged"];
    const isAccepted = submission.verdict === OK_VERDICT;

    for (const tag of tags) {
      attemptedByTag.set(tag, (attemptedByTag.get(tag) ?? 0) + 1);
    }

    if (isAccepted) {
      if (!acceptedByProblem.has(key)) {
        acceptedByProblem.set(key, submission.problem);
        for (const tag of tags) {
          solvedByTag.set(tag, (solvedByTag.get(tag) ?? 0) + 1);
        }
      }
      continue;
    }

    for (const tag of tags) {
      failedByTag.set(tag, (failedByTag.get(tag) ?? 0) + 1);
    }

    const verdict = submission.verdict ?? "UNKNOWN";
    failedVerdicts.set(verdict, (failedVerdicts.get(verdict) ?? 0) + 1);

    if (submission.problem.rating !== undefined) {
      const bandStart = Math.floor(submission.problem.rating / 100) * 100;
      failedRatings.set(bandStart, (failedRatings.get(bandStart) ?? 0) + 1);
    }
  }

  const tagStats = buildTagStats(solvedByTag, failedByTag, attemptedByTag);
  const weakTopics = detectWeakTopics(tagStats);
  const avoidedTopics = detectAvoidedTopics(tagStats);
  const strongTopics = detectStrongTopics(tagStats);
  const ratingComfortZone = detectRatingComfortZone([...acceptedByProblem.values()]);
  const weakRatingRanges = detectWeakRatingRanges(failedRatings);
  const failedPatterns = detectFailedPatterns(failedVerdicts, failedRatings);

  return {
    solvedProblemKeys: [...acceptedByProblem.keys()],
    totalSolved: acceptedByProblem.size,
    tagStats,
    weakTopics: mergeTopicInsights(weakTopics, avoidedTopics).slice(0, 8),
    strongTopics: strongTopics.slice(0, 8),
    avoidedTopics,
    ratingComfortZone,
    weakRatingRanges,
    failedPatterns,
    recentSubmissions: latest.slice(0, 15),
  };
}

function buildTagStats(
  solvedByTag: Map<string, number>,
  failedByTag: Map<string, number>,
  attemptedByTag: Map<string, number>,
): TagStats[] {
  const tags = new Set([
    ...IMPORTANT_TOPICS,
    ...solvedByTag.keys(),
    ...failedByTag.keys(),
    ...attemptedByTag.keys(),
  ]);

  return [...tags]
    .map((tag) => {
      const solvedCount = solvedByTag.get(tag) ?? 0;
      const failedCount = failedByTag.get(tag) ?? 0;
      const attemptedCount = attemptedByTag.get(tag) ?? 0;
      const acceptanceRate =
        attemptedCount === 0 ? 0 : Math.round((solvedCount / attemptedCount) * 100);

      return {
        tag,
        solvedCount,
        failedCount,
        attemptedCount,
        acceptanceRate,
      };
    })
    .sort((a, b) => b.attemptedCount - a.attemptedCount || a.tag.localeCompare(b.tag));
}

function detectWeakTopics(tagStats: TagStats[]): TopicInsight[] {
  return tagStats
    .filter((stat) => {
      if (stat.attemptedCount === 0) {
        return false;
      }

      return (
        (stat.failedCount >= 4 && (stat.acceptanceRate < 55 || stat.failedCount > stat.solvedCount)) ||
        (stat.attemptedCount >= 5 && stat.acceptanceRate < 35) ||
        (IMPORTANT_TOPICS.includes(stat.tag) &&
          stat.attemptedCount >= 3 &&
          stat.solvedCount <= 1)
      );
    })
    .map((stat) => ({
      ...stat,
      reason: weaknessReason(stat),
    }))
    .sort(
      (a, b) =>
        b.failedCount - a.failedCount ||
        a.acceptanceRate - b.acceptanceRate ||
        a.solvedCount - b.solvedCount,
    );
}

function detectAvoidedTopics(tagStats: TagStats[]): TopicInsight[] {
  return tagStats
    .filter(
      (stat) =>
        IMPORTANT_TOPICS.includes(stat.tag) &&
        stat.solvedCount <= 1 &&
        stat.attemptedCount <= 2,
    )
    .map((stat) => ({
      ...stat,
      reason:
        stat.attemptedCount === 0
          ? "You have almost no recent practice in this core topic."
          : "You have touched this core topic only lightly.",
    }))
    .sort(
      (a, b) =>
        a.solvedCount - b.solvedCount ||
        IMPORTANT_TOPICS.indexOf(a.tag) - IMPORTANT_TOPICS.indexOf(b.tag),
    )
    .slice(0, 6);
}

function detectStrongTopics(tagStats: TagStats[]): TopicInsight[] {
  return tagStats
    .filter(
      (stat) =>
        stat.solvedCount >= 4 &&
        stat.acceptanceRate >= 45 &&
        stat.solvedCount >= stat.failedCount,
    )
    .map((stat) => ({
      ...stat,
      reason: `You solve ${stat.tag} problems consistently with a ${stat.acceptanceRate}% acceptance signal.`,
    }))
    .sort((a, b) => b.solvedCount - a.solvedCount || b.acceptanceRate - a.acceptanceRate);
}

function detectRatingComfortZone(problems: CodeforcesProblem[]): RatingBand | null {
  const rated = problems
    .map((problem) => problem.rating)
    .filter((rating): rating is number => rating !== undefined);

  if (rated.length === 0) {
    return null;
  }

  const bands = new Map<number, number>();
  for (const rating of rated) {
    const bandStart = Math.floor(rating / 200) * 200;
    bands.set(bandStart, (bands.get(bandStart) ?? 0) + 1);
  }

  const [min, solvedCount] = [...bands.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    min,
    max: min + 199,
    solvedCount,
  };
}

function detectWeakRatingRanges(failedRatings: Map<number, number>): RatingBand[] {
  return [...failedRatings.entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([min, solvedCount]) => ({
      min,
      max: min + 99,
      solvedCount,
    }));
}

function detectFailedPatterns(
  failedVerdicts: Map<string, number>,
  failedRatings: Map<number, number>,
): FailedPattern[] {
  const verdictPatterns = [...failedVerdicts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([verdict, count]) => ({
      label: verdict.replaceAll("_", " "),
      detail: `${count} recent failed submissions ended with this verdict.`,
      count,
    }));

  const ratingPattern = [...failedRatings.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!ratingPattern) {
    return verdictPatterns;
  }

  return [
    ...verdictPatterns,
    {
      label: `${ratingPattern[0]}-${ratingPattern[0] + 99} rating friction`,
      detail: `${ratingPattern[1]} failed attempts landed in this rating range.`,
      count: ratingPattern[1],
    },
  ];
}

function weaknessReason(stat: TagStats): string {
  if (stat.failedCount >= 4 && stat.acceptanceRate < 35) {
    return `High failed volume and only ${stat.acceptanceRate}% acceptance in ${stat.tag}.`;
  }

  if (stat.failedCount >= 4) {
    return `You have ${stat.failedCount} recent failed submissions tagged ${stat.tag}.`;
  }

  if (stat.acceptanceRate < 35) {
    return `Your recent ${stat.tag} acceptance signal is low at ${stat.acceptanceRate}%.`;
  }

  return `You have very few solved problems in this important topic.`;
}

function mergeTopicInsights(
  primary: TopicInsight[],
  secondary: TopicInsight[],
): TopicInsight[] {
  const byTag = new Map<string, TopicInsight>();

  for (const insight of [...primary, ...secondary]) {
    if (!byTag.has(insight.tag)) {
      byTag.set(insight.tag, insight);
    }
  }

  return [...byTag.values()];
}
