import { NextResponse } from "next/server";
import { analyzeSubmissions, buildProfile } from "@/lib/analysis";
import { CodeforcesError, fetchCodeforcesBundle } from "@/lib/codeforces";
import { buildRecommendations } from "@/lib/recommendations";

interface RouteContext {
  params: Promise<{
    handle: string;
  }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { handle } = await context.params;

  if (!handle.trim()) {
    return NextResponse.json(
      { error: "Codeforces handle not found." },
      { status: 404 },
    );
  }

  try {
    const bundle = await fetchCodeforcesBundle(handle);
    const analysis = analyzeSubmissions(bundle.submissions);
    const profile = buildProfile(bundle.user, bundle.rating, bundle.submissions);
    const recommendations = buildRecommendations({
      problems: bundle.problemset.problems,
      solvedProblemKeys: new Set(analysis.solvedProblemKeys),
      weakTags: analysis.weakTopics.map((topic) => topic.tag),
      userRating: profile.rating,
    });

    return NextResponse.json({
      profile,
      analysis,
      recommendations,
    });
  } catch (error) {
    if (error instanceof CodeforcesError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.kind === "not_found" ? 404 : 502 },
      );
    }

    return NextResponse.json(
      { error: "Could not fetch Codeforces data. Try again later." },
      { status: 502 },
    );
  }
}
