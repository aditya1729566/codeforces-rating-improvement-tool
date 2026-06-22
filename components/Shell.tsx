import Link from "next/link";

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
      <nav className="sticky top-0 z-20 mb-8 flex items-center justify-between border-b border-slate-800/80 bg-black/70 pb-4 pt-1 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg border border-sky-300/30 bg-sky-300/10 font-black text-sky-200 shadow-[inset_0_0_24px_rgba(56,189,248,0.12)]">
            01
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-300">
              Codeforces lab
            </p>
            <h1 className="text-lg font-semibold text-white">Practice Compass</h1>
          </div>
        </Link>
        <div className="flex items-center gap-2 text-sm">
          <Link className="rounded-md px-3 py-2 text-slate-300 hover:bg-slate-900 hover:text-white" href="/">
            Search
          </Link>
          <Link className="rounded-md px-3 py-2 text-slate-300 hover:bg-slate-900 hover:text-white" href="/goals">
            Goals
          </Link>
          <Link className="rounded-md px-3 py-2 text-slate-300 hover:bg-slate-900 hover:text-white" href="/studio">
            Studio
          </Link>
        </div>
      </nav>
      {children}
    </main>
  );
}
