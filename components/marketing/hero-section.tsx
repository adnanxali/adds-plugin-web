export function HeroSection() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-zinc-200 bg-gradient-to-b from-white via-teal-50/30 to-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:px-8 lg:py-24">
        <div className="flex flex-col justify-center">
          <p className="mb-5 w-fit rounded-full border border-teal-200 bg-white px-4 py-2 text-sm font-medium text-teal-800">
            Built for AI response moments
          </p>
          <h1 className="max-w-4xl text-5xl font-semibold tracking-normal text-zinc-950 sm:text-6xl lg:text-7xl">
            Reach customers while AI is thinking.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600">
            Create and manage advertisements that appear naturally during AI processing time, without interrupting the user experience.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a className="rounded-md bg-teal-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-visible-ring" href="/console">
              Start Advertising
            </a>
            <a className="rounded-md border border-zinc-300 bg-white px-5 py-3 text-center text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 focus-visible-ring" href="#how-it-works">
              See How It Works
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xl shadow-zinc-200/70">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
            <div className="mb-4 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-400" aria-hidden="true" />
              <span className="h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="ml-3 text-xs font-medium text-zinc-500">AI workspace preview</span>
            </div>
            <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
              <div className="rounded-lg bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-zinc-500">Assistant is preparing your answer</p>
                <div className="mt-5 space-y-3">
                  <div className="h-3 w-11/12 animate-pulse rounded bg-zinc-200" />
                  <div className="h-3 w-9/12 animate-pulse rounded bg-zinc-200" />
                  <div className="h-3 w-10/12 animate-pulse rounded bg-zinc-200" />
                </div>
                <div className="mt-8 rounded-lg border border-teal-100 bg-teal-50 p-4">
                  <p className="text-xs font-semibold uppercase text-teal-700">Processing</p>
                  <p className="mt-2 text-sm text-zinc-700">A relevant sponsored card can occupy the wait state without blocking the answer.</p>
                </div>
              </div>
              <aside className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm" aria-label="Sponsored advertisement mockup">
                <p className="text-xs font-semibold uppercase text-zinc-500">Sponsored</p>
                <h2 className="mt-3 text-lg font-semibold text-zinc-950">Launch faster with clean campaign tools</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  A compact ad card appears while the model prepares a response.
                </p>
                <button className="mt-5 w-full rounded-md bg-zinc-950 px-4 py-2 text-sm font-semibold text-white" type="button">
                  Learn More
                </button>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
