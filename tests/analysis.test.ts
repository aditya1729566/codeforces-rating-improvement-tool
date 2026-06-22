import { describe, expect, it } from "vitest";
import { analyzeSubmissions, problemKey } from "@/lib/analysis";
import type { CodeforcesProblem, CodeforcesSubmission } from "@/types/codeforces";

function problem(overrides: Partial<CodeforcesProblem>): CodeforcesProblem {
  return {
    contestId: 1,
    index: "A",
    name: "Sample",
    type: "PROGRAMMING",
    rating: 1000,
    tags: ["implementation"],
    ...overrides,
  };
}

function submission(
  id: number,
  cfProblem: CodeforcesProblem,
  verdict: string,
): CodeforcesSubmission {
  return {
    id,
    contestId: cfProblem.contestId,
    creationTimeSeconds: 1_700_000_000 - id,
    relativeTimeSeconds: 0,
    problem: cfProblem,
    author: {
      members: [{ handle: "tester" }],
      participantType: "PRACTICE",
      ghost: false,
    },
    programmingLanguage: "GNU C++17",
    verdict,
    testset: "TESTS",
    passedTestCount: 0,
    timeConsumedMillis: 0,
    memoryConsumedBytes: 0,
  };
}

describe("analyzeSubmissions", () => {
  it("counts accepted problems once and detects weak and strong topics", () => {
    const dpProblem = problem({ contestId: 10, index: "B", name: "DP", tags: ["dp"], rating: 1200 });
    const mathProblem = problem({ contestId: 11, index: "C", name: "Math", tags: ["math"], rating: 1000 });
    const greedyProblems = Array.from({ length: 5 }, (_, index) =>
      problem({
        contestId: 20 + index,
        index: "A",
        name: `Greedy ${index}`,
        tags: ["greedy"],
        rating: 900 + index * 100,
      }),
    );

    const submissions = [
      submission(1, dpProblem, "WRONG_ANSWER"),
      submission(2, dpProblem, "WRONG_ANSWER"),
      submission(3, dpProblem, "TIME_LIMIT_EXCEEDED"),
      submission(4, dpProblem, "WRONG_ANSWER"),
      submission(5, mathProblem, "OK"),
      submission(6, mathProblem, "OK"),
      ...greedyProblems.map((cfProblem, index) => submission(20 + index, cfProblem, "OK")),
    ];

    const analysis = analyzeSubmissions(submissions);

    expect(analysis.solvedProblemKeys.filter((key) => key === problemKey(mathProblem))).toHaveLength(1);
    expect(analysis.weakTopics.map((topic) => topic.tag)).toContain("dp");
    expect(analysis.strongTopics.map((topic) => topic.tag)).toContain("greedy");
    expect(analysis.ratingComfortZone).toEqual({ min: 1000, max: 1199, solvedCount: 3 });
  });

  it("marks important topics as avoided when untouched", () => {
    const analysis = analyzeSubmissions([]);

    expect(analysis.avoidedTopics.map((topic) => topic.tag)).toContain("implementation");
    expect(analysis.totalSolved).toBe(0);
  });
});
