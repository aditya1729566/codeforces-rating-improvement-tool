"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, CommandLineIcon } from "@heroicons/react/24/outline";
import { RankBadge, RatingPill, TopicTag } from "@/components/CodeforcesBadges";
import { STORAGE_KEYS, readString, writeString } from "@/lib/storage";

export function HomeClient() {
  const router = useRouter();
  const [handle, setHandle] = useState("");
  const [lastHandle, setLastHandle] = useState("");

  useEffect(() => {
    const stored = readString(STORAGE_KEYS.lastHandle);
    setLastHandle(stored);
    setHandle(stored);
  }, []);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanHandle = handle.trim();
    if (!cleanHandle) {
      return;
    }

    writeString(STORAGE_KEYS.lastHandle, cleanHandle);
    router.push(`/dashboard/${encodeURIComponent(cleanHandle)}`);
  }

  return (
    <div className="grid flex-1 items-center gap-8 pb-10 lg:grid-cols-[1.02fr_0.98fr]">
      <section className="pt-4">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">
          <CommandLineIcon className="h-4 w-4" />
          Codeforces training dashboard
        </div>
        <h2 className="max-w-3xl text-4xl font-black leading-[0.98] text-white sm:text-6xl">
          Practice like every submission leaves evidence.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
          Drop in a handle and get a coach-style dashboard: rank context, weak tags, rating friction, today&apos;s set, and a roadmap that respects your actual history.
        </p>
        <form className="surface mt-8 flex max-w-xl flex-col gap-3 rounded-lg p-3 sm:flex-row" onSubmit={submit}>
          <input
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="tourist"
            className="min-h-12 flex-1 rounded-md border border-slate-800 bg-slate-950/80 px-4 text-white outline-none ring-sky-300/25 placeholder:text-slate-600 focus:ring-4"
          />
          <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-sky-300 px-5 font-semibold text-slate-950 hover:bg-sky-200" type="submit">
            Open dashboard <ArrowRightIcon className="h-4 w-4" />
          </button>
        </form>
        {lastHandle && (
          <button
            className="mt-3 text-sm text-slate-300 hover:text-sky-100"
            type="button"
            onClick={() => router.push(`/dashboard/${encodeURIComponent(lastHandle)}`)}
          >
            Reopen last dossier: <span className="font-semibold text-white">{lastHandle}</span>
          </button>
        )}
      </section>

      <section className="space-y-4">
        <MockDashboardPreview />
        <div className="grid gap-3 sm:grid-cols-2">
          <SampleInsightCard
            title="DP conversion is soft"
            metric="38% AC"
            detail="High retry volume, low conversion. Start below range, then upsolve one failed DP."
            tags={["dp", "binary search"]}
          />
          <SampleInsightCard
            title="Greedy is carrying"
            metric="72 solved"
            detail="Keep it as a warm-up lane, but do not let it crowd out graph practice."
            tags={["greedy", "implementation"]}
          />
        </div>
      </section>
    </div>
  );
}

function MockDashboardPreview() {
  return (
    <div className="surface relative overflow-hidden rounded-lg p-5">
      <div className="accent-rule absolute inset-x-0 top-0 h-1" />
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Dashboard preview</p>
          <h3 className="mt-1 text-xl font-semibold text-white">Training room, not brochure</h3>
        </div>
        <RankBadge rank="expert" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <PreviewStat label="Rating" value="1684" />
        <PreviewStat label="Solved" value="421" />
        <PreviewStat label="Next set" value="12" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/45 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-200">Weakness heat</p>
            <span className="text-xs text-slate-400">failed + low AC</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <MockHeat tag="dp" tone="hot" />
            <MockHeat tag="graphs" tone="warm" />
            <MockHeat tag="binary search" tone="warm" />
            <MockHeat tag="math" tone="cool" />
          </div>
        </div>
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/45 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200">Today&apos;s Training</p>
            <span className="text-xs text-slate-400">90 min</span>
          </div>
          <div className="space-y-2">
            <PreviewProblem name="Vasya and Robot" rating={1300} tags={["binary search", "greedy"]} />
            <PreviewProblem name="Graph Paths" rating={1500} tags={["graphs"]} />
            <PreviewProblem name="Hard Process" rating={1600} tags={["two pointers"]} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-950/45 p-3">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-black text-white">{value}</p>
    </div>
  );
}

function MockHeat({ tag, tone }: { tag: string; tone: "hot" | "warm" | "cool" }) {
  const toneClass =
    tone === "hot"
      ? "border-red-400/35 bg-red-500/15"
      : tone === "warm"
        ? "border-amber-300/35 bg-amber-400/10"
        : "border-sky-300/25 bg-sky-400/10";

  return (
    <div className={`rounded-md border p-2 ${toneClass}`}>
      <p className="truncate text-xs font-semibold text-white">{tag}</p>
      <div className="mt-2 h-1 rounded-full bg-slate-800" />
    </div>
  );
}

function PreviewProblem({ name, rating, tags }: { name: string; rating: number; tags: string[] }) {
  return (
    <div className="rounded-md border border-slate-800 bg-slate-950/45 p-2">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-medium text-white">{name}</p>
        <RatingPill rating={rating} />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <TopicTag key={tag} tag={tag} />
        ))}
      </div>
    </div>
  );
}

function SampleInsightCard({
  title,
  metric,
  detail,
  tags,
}: {
  title: string;
  metric: string;
  detail: string;
  tags: string[];
}) {
  return (
    <div className="rounded-lg border border-slate-800/80 bg-slate-950/45 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <span className="rounded-md border border-amber-300/25 bg-amber-300/10 px-2 py-1 text-xs font-bold text-amber-100">
          {metric}
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <TopicTag key={tag} tag={tag} />
        ))}
      </div>
    </div>
  );
}
