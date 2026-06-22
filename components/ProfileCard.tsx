import { RankBadge, RatingPill } from "@/components/CodeforcesBadges";
import type { NormalizedProfile } from "@/types/codeforces";

interface ProfileCardProps {
  profile: NormalizedProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const stats = [
    { label: "Current rating", value: <RatingPill rating={profile.rating} /> },
    { label: "Max rating", value: <RatingPill rating={profile.maxRating} /> },
    { label: "Rank", value: <RankBadge rank={profile.rank} /> },
    { label: "Solved", value: <span>{profile.totalSolved}</span> },
  ];

  return (
    <section className="surface relative overflow-hidden rounded-lg p-5">
      <div className="accent-rule absolute inset-x-0 top-0 h-1" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {profile.titlePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.titlePhoto}
              alt={`${profile.handle} avatar`}
              className="h-16 w-16 rounded-lg border border-slate-600 object-cover shadow-lg"
            />
          ) : (
            <div className="grid h-16 w-16 place-items-center rounded-lg border border-sky-300/30 bg-sky-300/10 text-xl font-bold text-sky-100">
              {profile.handle.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">Handle dossier</p>
            <h2 className="mt-1 text-3xl font-black text-white">{profile.handle}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RankBadge rank={profile.rank} />
              <span className="text-sm capitalize text-slate-400">Peak: {profile.maxRank}</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-lg border border-slate-800/80 bg-slate-800 p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400">{stat.label}</p>
              <div className="mt-2 text-xl font-bold text-white">{stat.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
