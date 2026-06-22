import { describe, expect, it } from "vitest";
import { buildGoalPlan, detectGoalType } from "@/lib/goalPlanner";
import type { GoalInput } from "@/types/goals";

const baseInput: GoalInput = {
  goalText: "Reach Expert",
  targetRating: 1600,
  timeframeDays: 30,
  dailyMinutes: 60,
  intensity: "balanced",
};

describe("goal planner", () => {
  it("detects rating goals", () => {
    expect(detectGoalType(baseInput)).toBe("rating");
  });

  it("warns on unrealistic rating jumps", () => {
    const plan = buildGoalPlan({
      input: { ...baseInput, targetRating: 2200 },
      currentRating: 1200,
      analysis: null,
      recommendations: [],
    });

    expect(plan.warnings.join(" ")).toMatch(/aggressive/i);
    expect(plan.summary).not.toMatch(/guarantee/i);
  });

  it("detects topic goals", () => {
    expect(
      detectGoalType({
        goalText: "Improve graphs",
        targetTopic: "graphs",
        timeframeDays: 7,
        dailyMinutes: 45,
        intensity: "easy",
      }),
    ).toBe("topic");
  });
});
