import type { CodeforcesProblem, CodeforcesSubmission } from "./codeforces";

export interface TagStats {
  tag: string;
  solvedCount: number;
  failedCount: number;
  attemptedCount: number;
  acceptanceRate: number;
}

export interface TopicInsight extends TagStats {
  reason: string;
}

export interface RatingBand {
  min: number;
  max: number;
  solvedCount: number;
}

export interface FailedPattern {
  label: string;
  detail: string;
  count: number;
}

export interface AnalysisResult {
  solvedProblemKeys: string[];
  totalSolved: number;
  tagStats: TagStats[];
  weakTopics: TopicInsight[];
  strongTopics: TopicInsight[];
  avoidedTopics: TopicInsight[];
  ratingComfortZone: RatingBand | null;
  weakRatingRanges: RatingBand[];
  failedPatterns: FailedPattern[];
  recentSubmissions: CodeforcesSubmission[];
}

export interface RecommendedProblem {
  key: string;
  name: string;
  contestId: number;
  index: string;
  rating: number;
  tags: string[];
  link: string;
  reason: string;
}

export interface RecommendationBuckets {
  warmup: RecommendedProblem[];
  practice: RecommendedProblem[];
  stretch: RecommendedProblem[];
}

export interface RecommendationInput {
  problems: CodeforcesProblem[];
  solvedProblemKeys: Set<string>;
  weakTopics: TopicInsight[];
  userRating: number | null;
}
