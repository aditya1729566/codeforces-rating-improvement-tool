import type { RecommendedProblem } from "./analysis";

export type GoalIntensity = "easy" | "balanced" | "aggressive";
export type GoalType =
  | "rating"
  | "topic"
  | "problem_count"
  | "contest_prep"
  | "custom";

export interface GoalInput {
  goalText: string;
  targetRating?: number;
  targetTopic?: string;
  timeframeDays: number;
  dailyMinutes: number;
  intensity: GoalIntensity;
}

export interface WeeklyPlan {
  week: number;
  title: string;
  focus: string[];
  problemTarget: number;
  tasks: string[];
}

export interface GoalPlan {
  id: string;
  createdAt: string;
  type: GoalType;
  input: GoalInput;
  accountContext: {
    currentRating: number | null;
    solvedCount: number;
    focusTopics: string[];
    comfortZone: string | null;
  };
  summary: string;
  realityCheck: string;
  weeklyRoadmap: WeeklyPlan[];
  dailyTemplate: string[];
  recommendedProblems: RecommendedProblem[];
  milestones: string[];
  revisionDays: string[];
  contestPracticeDays: string[];
  warnings: string[];
}
