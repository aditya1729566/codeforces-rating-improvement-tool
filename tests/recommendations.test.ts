import { describe, expect, it } from "vitest";
import { buildRecommendations, recommendationRanges } from "@/lib/recommendations";
import { problemKey } from "@/lib/analysis";
import type { CodeforcesProblem } from "@/types/codeforces";

function cfProblem(contestId: number, index: string, rating: number, tags: string[]): CodeforcesProblem {
  return {
    contestId,
    index,
    name: `${contestId}${index}`,
    type: "PROGRAMMING",
    rating,
    tags,
  };
}

describe("recommendations", () => {
  it("uses unrated default ranges", () => {
    expect(recommendationRanges(null)).toEqual({
      warmup: { min: 800, max: 900 },
      practice: { min: 1000, max: 1100 },
      stretch: { min: 1200, max: 1300 },
    });
  });

  it("excludes solved problems and fills rating buckets", () => {
    const solved = cfProblem(1, "A", 1000, ["dp"]);
    const problems = [
      solved,
      cfProblem(2, "A", 900, ["dp"]),
      cfProblem(3, "A", 1100, ["dp"]),
      cfProblem(4, "A", 1300, ["graphs"]),
    ];

    const recommendations = buildRecommendations({
      problems,
      solvedProblemKeys: new Set([problemKey(solved)]),
      weakTags: ["dp"],
      userRating: 1200,
    });

    expect(recommendations.warmup.map((item) => item.key)).not.toContain(problemKey(solved));
    expect(recommendations.warmup[0].rating).toBe(900);
    expect(recommendations.practice[0].rating).toBe(1100);
    expect(recommendations.stretch[0].rating).toBe(1300);
  });
});
