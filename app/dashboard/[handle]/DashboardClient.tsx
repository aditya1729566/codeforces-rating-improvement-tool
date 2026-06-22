"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProfileCard } from "@/components/ProfileCard";
import { ProblemTable } from "@/components/ProblemTable";
import { StrongTopics } from "@/components/StrongTopics";
import { TodaysTraining } from "@/components/TodaysTraining";
import { WeaknessHeatmap } from "@/components/WeaknessHeatmap";
import { WeakTopics } from "@/components/WeakTopics";
import { STORAGE_KEYS, readJson, toggleStoredKey, writeString } from "@/lib/storage";
import type { AnalysisResult, RecommendationBuckets } from "@/types/analysis";
import type { NormalizedProfile } from "@/types/codeforces";

interface DashboardClientProps {
  handle: string;
}

interface DashboardPayload {
  profile: NormalizedProfile;
  analysis: AnalysisResult;
  recommendations: RecommendationBuckets;
}

export function DashboardClient({ handle }: DashboardClientProps) {
  const [payload, setPayload] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  useEffect(() => {
    setBookmarked(new Set(readJson<string[]>(STORAGE_KEYS.bookmarkedProblems, [])));
    setCompleted(new Set(readJson<string[]>(STORAGE_KEYS.completedProblems, [])));
  }, []);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/codeforces/${encodeURIComponent(handle)}`);
        const data = (await response.json()) as DashboardPayload | { error: string };

        if (!response.ok || "error" in data) {
          throw new Error("error" in data ? data.error : "Could not fetch Codeforces data. Try again later.");
        }

        if (!ignore) {
          setPayload(data);
          writeString(STORAGE_KEYS.lastHandle, handle);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(loadError instanceof Error ? loadError.message : "Could not fetch Codeforces data. Try again later.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [handle]);

  const solvedEnough = (payload?.analysis.totalSolved ?? 0) > 0;
  const allRecommendations = useMemo(() => {
    if (!payload) {
      return [];
    }

    return [
      ...payload.recommendations.warmup,
      ...payload.recommendations.practice,
      ...payload.recommendations.stretch,
    ];
  }, [payload]);

  function toggleBookmark(key: string) {
    setBookmarked(new Set(toggleStoredKey(STORAGE_KEYS.bookmarkedProblems, key)));
  }

  function toggleCompleted(key: string) {
    setCompleted(new Set(toggleStoredKey(STORAGE_KEYS.completedProblems, key)));
  }

  if (isLoading) {
    return <DashboardLoading handle={handle} />;
  }

  if (error) {
    return (
      <div className="surface rounded-lg p-6">
        <p className="text-xs uppercase tracking-[0.18em] text-rose-200">Lookup failed</p>
        <h2 className="text-xl font-semibold text-white">{error}</h2>
        <p className="mt-2 text-sm text-rose-200">
          Check the handle spelling or try again when Codeforces is reachable.
        </p>
        <Link className="mt-5 inline-block rounded-md bg-sky-300 px-4 py-2 font-semibold text-slate-950 hover:bg-sky-200" href="/">
          Search another handle
        </Link>
      </div>
    );
  }

  if (!payload) {
    return null;
  }

  return (
    <div className="space-y-6">
      <ProfileCard profile={payload.profile} />

      {!solvedEnough && (
        <div className="rounded-lg border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
          Not enough submissions to analyze weaknesses yet.
        </div>
      )}

      <section className="grid gap-3 md:grid-cols-3">
        <SignalCard label="Open practice set" value={allRecommendations.length.toString()} detail="fresh recommendations" />
        <SignalCard label="Bookmarked" value={bookmarked.size.toString()} detail="saved for later" />
        <SignalCard label="Completed" value={completed.size.toString()} detail="marked locally" />
      </section>

      <TodaysTraining weakTopics={payload.analysis.weakTopics} recommendations={payload.recommendations} />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <WeakTopics topics={payload.analysis.weakTopics} avoided={payload.analysis.avoidedTopics} />
        <StrongTopics topics={payload.analysis.strongTopics} />
      </div>

      <WeaknessHeatmap topics={payload.analysis.weakTopics} />

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="surface rounded-lg p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-amber-200/90">Difficulty map</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Rating Comfort Zone</h2>
          {payload.analysis.ratingComfortZone ? (
            <div className="mt-4 rounded-lg border border-amber-300/20 bg-amber-300/10 p-4">
              <p className="text-3xl font-black text-amber-100">
                {payload.analysis.ratingComfortZone.min}-{payload.analysis.ratingComfortZone.max}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {payload.analysis.ratingComfortZone.solvedCount} accepted problems in your densest band.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-400">No rated accepted problems found yet.</p>
          )}
          <h3 className="mt-5 text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">Failed patterns</h3>
          <div className="mt-3 space-y-2">
            {payload.analysis.failedPatterns.map((pattern) => (
              <div key={pattern.label} className="rounded-md border border-slate-800/70 bg-slate-950/40 p-3">
                <p className="font-medium text-white">{pattern.label}</p>
                <p className="text-sm text-slate-400">{pattern.detail}</p>
              </div>
            ))}
            {payload.analysis.failedPatterns.length === 0 && (
              <p className="text-sm text-slate-400">No repeated failed pattern found yet.</p>
            )}
          </div>
        </section>

        <section className="surface rounded-lg p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-sky-300">Last signals</p>
              <h2 className="mt-1 text-lg font-semibold text-white">Recent Submissions</h2>
              <p className="text-sm text-slate-400">Latest public submissions from Codeforces.</p>
            </div>
            <Link
              href={`/goals?handle=${encodeURIComponent(handle)}`}
              className="rounded-md bg-sky-300 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-200"
            >
              Build goal
            </Link>
          </div>
          <div className="mt-4 max-h-80 overflow-auto rounded-lg border border-slate-800/80">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <tbody className="divide-y divide-slate-800">
                {payload.analysis.recentSubmissions.map((submission) => (
                  <tr key={submission.id} className="bg-slate-950/20">
                    <td className="px-3 py-2 text-white">{submission.problem.name}</td>
                    <td className="px-3 py-2 text-slate-400">{submission.problem.rating ?? "unrated"}</td>
                    <td className={submission.verdict === "OK" ? "px-3 py-2 text-emerald-200" : "px-3 py-2 text-rose-200"}>
                      {submission.verdict ?? "TESTING"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ProblemTable
        buckets={payload.recommendations}
        bookmarked={bookmarked}
        completed={completed}
        onToggleBookmark={toggleBookmark}
        onToggleCompleted={toggleCompleted}
      />
    </div>
  );
}

function SignalCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-950/45 p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{detail}</p>
    </div>
  );
}

function DashboardLoading({ handle }: { handle: string }) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm uppercase tracking-[0.16em] text-sky-300">Building dossier</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">{handle}</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-40 animate-pulse rounded-lg border border-slate-800/70 bg-slate-900/70" />
        ))}
      </div>
    </div>
  );
}
