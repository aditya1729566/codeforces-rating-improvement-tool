import type { AnalysisResult, RecommendedProblem } from "@/types/analysis";
import type { GoalInput, GoalPlan, GoalType, WeeklyPlan } from "@/types/goals";

interface BuildGoalPlanInput {
  input: GoalInput;
  currentRating: number | null;
  analysis: AnalysisResult | null;
  recommendations: RecommendedProblem[];
}

export function buildGoalPlan({
  input,
  currentRating,
  analysis,
  recommendations,
}: BuildGoalPlanInput): GoalPlan {
  const normalizedGoal = input.goalText.trim();
  const type = detectGoalType(input);
  const focusTopics = selectFocusTopics(input, analysis);
  const problemTarget = estimateProblemTarget(input);
  const warnings = buildWarnings(input, currentRating, problemTarget);
  const solvedCount = analysis?.totalSolved ?? 0;
  const comfortZone = analysis?.ratingComfortZone
    ? `${analysis.ratingComfortZone.min}-${analysis.ratingComfortZone.max}`
    : null;

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    type,
    input: {
      ...input,
      goalText: normalizedGoal,
    },
    accountContext: {
      currentRating,
      solvedCount,
      focusTopics,
      comfortZone,
    },
    summary: buildSummary(type, input, currentRating, solvedCount, focusTopics),
    realityCheck: buildRealityCheck(input, currentRating, warnings, analysis),
    weeklyRoadmap: buildWeeklyRoadmap(input, focusTopics, problemTarget, type, analysis),
    dailyTemplate: buildDailyTemplate(input, type, focusTopics, currentRating),
    recommendedProblems: prioritizePlanProblems(recommendations, focusTopics).slice(0, Math.min(problemTarget, 24)),
    milestones: buildMilestones(input, problemTarget, type, focusTopics, currentRating),
    revisionDays: buildRevisionDays(input.timeframeDays),
    contestPracticeDays: buildContestDays(input.timeframeDays, type),
    warnings,
  };
}

export function detectGoalType(input: GoalInput): GoalType {
  const text = input.goalText.toLowerCase();

  if (input.targetRating !== undefined || /rating|specialist|expert|candidate master|pupil/.test(text)) {
    return "rating";
  }

  if (input.targetTopic || /dp|graph|tree|math|greedy|string|number theory|binary search/.test(text)) {
    return "topic";
  }

  if (/solve\s+\d+|\d+\s+problems?/.test(text)) {
    return "problem_count";
  }

  if (/icpc|contest|round|competition/.test(text)) {
    return "contest_prep";
  }

  return "custom";
}

function selectFocusTopics(input: GoalInput, analysis: AnalysisResult | null): string[] {
  if (input.targetTopic) {
    return [input.targetTopic];
  }

  const weakTopics = analysis?.weakTopics.map((topic) => topic.tag) ?? [];
  if (weakTopics.length > 0) {
    return weakTopics.slice(0, input.timeframeDays <= 7 ? 2 : 5);
  }

  return ["implementation", "math", "greedy"];
}

function estimateProblemTarget(input: GoalInput): number {
  const minutesFactor = Math.max(1, Math.floor(input.dailyMinutes / 45));
  const intensityMultiplier = input.intensity === "easy" ? 0.75 : input.intensity === "aggressive" ? 1.35 : 1;
  const rawTarget = Math.round(input.timeframeDays * minutesFactor * intensityMultiplier);

  if (input.timeframeDays <= 7) {
    return clamp(rawTarget, 10, 20);
  }

  if (input.timeframeDays <= 30) {
    return clamp(rawTarget, 30, 60);
  }

  if (input.timeframeDays <= 90) {
    return clamp(rawTarget, 75, 150);
  }

  return clamp(rawTarget, 150, 320);
}

function buildWarnings(
  input: GoalInput,
  currentRating: number | null,
  problemTarget: number,
): string[] {
  const warnings: string[] = [];

  if (input.targetRating !== undefined && currentRating !== null) {
    const gain = input.targetRating - currentRating;
    const aggressiveGain = input.timeframeDays <= 30 ? 200 : input.timeframeDays <= 90 ? 350 : 600;

    if (gain > aggressiveGain) {
      warnings.push("The rating target is aggressive for this timeframe. Treat it as a direction, not a guarantee.");
    }
  }

  if (input.dailyMinutes < 30) {
    warnings.push("Less than 30 minutes per day is enough for maintenance, but progress may be slow.");
  }

  if (problemTarget / input.timeframeDays > 3) {
    warnings.push("The problem volume is high. Keep upsolving quality above raw count.");
  }

  return warnings;
}

function buildSummary(
  type: GoalType,
  input: GoalInput,
  currentRating: number | null,
  solvedCount: number,
  focusTopics: string[],
): string {
  const ratingText = currentRating === null ? "unrated" : `${currentRating}-rated`;
  const topicText = focusTopics.slice(0, 3).join(", ");

  if (type === "rating" && input.targetRating) {
    return `Move from ${ratingText} toward ${input.targetRating} by attacking ${topicText || "your weak tags"} first. Current solved volume: ${solvedCount}.`;
  }

  if (type === "topic") {
    return `Build confidence in ${input.targetTopic ?? topicText} using your current weak-tag profile and rated problem history.`;
  }

  if (type === "contest_prep") {
    return `Prepare for contests with mixed sets around ${topicText || "your weakest topics"}, virtual rounds, and disciplined upsolving.`;
  }

  return `Turn "${input.goalText}" into a ${input.timeframeDays}-day roadmap tuned to ${ratingText}, ${solvedCount} solved problems, and ${topicText || "your latest submissions"}.`;
}

function buildRealityCheck(
  input: GoalInput,
  currentRating: number | null,
  warnings: string[],
  analysis: AnalysisResult | null,
): string {
  if (warnings.length > 0) {
    return warnings[0];
  }

  if (currentRating === null) {
    return "Start with consistency and rating discovery. The first goal is finding your reliable problem range.";
  }

  const comfort = analysis?.ratingComfortZone
    ? `${analysis.ratingComfortZone.min}-${analysis.ratingComfortZone.max}`
    : "your current comfort band";
  const topWeak = analysis?.weakTopics[0];

  if (topWeak) {
    return `Your comfort zone is around ${comfort}. The plan starts near that range and prioritizes ${topWeak.tag}, where recent failed volume is highest.`;
  }

  return `This is realistic if you solve near ${comfort}, upsolve misses, and revise instead of only collecting attempts.`;
}

function buildWeeklyRoadmap(
  input: GoalInput,
  focusTopics: string[],
  problemTarget: number,
  type: GoalType,
  analysis: AnalysisResult | null,
): WeeklyPlan[] {
  const weekCount = Math.max(1, Math.ceil(input.timeframeDays / 7));
  const plans: WeeklyPlan[] = [];

  for (let week = 1; week <= weekCount; week += 1) {
    const phase =
      week === 1
        ? "Foundation"
        : week === weekCount
          ? "Stretch and review"
          : "Growth";
    const weeklyProblems = Math.max(3, Math.round(problemTarget / weekCount));
    const topics = rotateTopics(focusTopics, week);
    const topicStats = topics
      .map((topic) => analysis?.tagStats.find((stat) => stat.tag === topic))
      .filter((stat): stat is NonNullable<typeof stat> => stat !== undefined);
    const statLine = topicStats.length > 0
      ? `Baseline: ${topicStats.map((stat) => `${stat.tag} ${stat.acceptanceRate}% AC, ${stat.failedCount} failed`).join("; ")}.`
      : `Baseline: use ${topics.join(", ")} as the main focus set.`;

    plans.push({
      week,
      title: `${phase} week ${week}`,
      focus: topics,
      problemTarget: weeklyProblems,
      tasks: [
        `${statLine} Solve ${weeklyProblems} problems around ${topics.join(", ")}.`,
        `Upsolve every failed ${topics[0] ?? "focus-topic"} problem before moving to harder work.`,
        week % 2 === 0 || type === "rating" || type === "contest_prep"
          ? `Add one timed virtual contest, then tag mistakes by ${topics.join(" / ")}.`
          : `Review notes and repeat two older problems from ${topics.join(" or ")}.`,
      ],
    });
  }

  return plans;
}

function buildDailyTemplate(
  input: GoalInput,
  type: GoalType,
  focusTopics: string[],
  currentRating: number | null,
): string[] {
  const topic = focusTopics[0] ?? "implementation";
  const ratingBand = currentRating === null
    ? "800-1300"
    : `${Math.max(800, currentRating - 200)}-${currentRating + 150}`;
  const template = [
    `10 min: review yesterday's ${topic} mistakes or saved notes.`,
    `Main block: solve one ${ratingBand} rated problem without editorials.`,
    `Upsolving block: write the missing observation for every failed ${topic} attempt.`,
  ];

  if (input.dailyMinutes >= 90) {
    template.push("Stretch block: attempt one harder problem or a timed mini-set.");
  }

  if (type === "contest_prep" || type === "rating") {
    template.push("Contest habit: track wrong submissions and time spent per problem.");
  }

  return template;
}

function buildMilestones(
  input: GoalInput,
  problemTarget: number,
  type: GoalType,
  focusTopics: string[],
  currentRating: number | null,
): string[] {
  const first = Math.max(3, Math.round(problemTarget * 0.25));
  const middle = Math.max(first + 1, Math.round(problemTarget * 0.6));
  const primaryTopic = focusTopics[0] ?? "your main weak topic";
  const ratingText = currentRating === null ? "unrated baseline" : `${currentRating} rating baseline`;

  return [
    `Complete ${first} easier ${primaryTopic} problems and summarize recurring mistakes from your ${ratingText}.`,
    `Reach ${middle} total solved plan problems with at least half from ${focusTopics.slice(0, 3).join(", ")}.`,
    type === "rating"
      ? "Finish the plan with a virtual contest plus full upsolving."
      : "Finish with a mixed review set covering every focus topic.",
  ];
}

function prioritizePlanProblems(
  recommendations: RecommendedProblem[],
  focusTopics: string[],
): RecommendedProblem[] {
  const focus = new Set(focusTopics);

  return [...recommendations].sort((a, b) => {
    const aScore = a.tags.filter((tag) => focus.has(tag)).length;
    const bScore = b.tags.filter((tag) => focus.has(tag)).length;
    return bScore - aScore || a.rating - b.rating;
  });
}

function buildRevisionDays(days: number): string[] {
  if (days <= 7) {
    return ["Final day: redo missed problems and rewrite key observations."];
  }

  return Array.from({ length: Math.ceil(days / 14) }, (_, index) => {
    const day = Math.min(days, (index + 1) * 14);
    return `Day ${day}: revision and upsolving checkpoint.`;
  });
}

function buildContestDays(days: number, type: GoalType): string[] {
  if (days <= 7) {
    return type === "contest_prep" || type === "rating" ? ["One short virtual contest near the end."] : [];
  }

  const interval = days <= 30 ? 7 : 14;
  return Array.from({ length: Math.floor(days / interval) }, (_, index) => {
    const day = (index + 1) * interval;
    return `Day ${day}: virtual contest, then upsolve within 24 hours.`;
  });
}

function rotateTopics(topics: string[], week: number): string[] {
  if (topics.length <= 2) {
    return topics;
  }

  const start = (week - 1) % topics.length;
  return [topics[start], topics[(start + 1) % topics.length]];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
