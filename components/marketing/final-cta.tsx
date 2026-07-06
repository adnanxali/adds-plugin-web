export function FinalCta() {
  return (
    <section id="final-cta" className="bg-white py-20">
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase text-teal-700">Ready for the next phase</p>
        <h2 className="mt-3 text-4xl font-semibold text-zinc-950 sm:text-5xl">
          Prepare your brand for AI-native attention.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-zinc-600">
          Create plugin-ready ads, test delivery, and record impressions with the current centralized schema.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a className="rounded-md bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible-ring" href="/console">
            Start Advertising
          </a>
          <a className="rounded-md border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 focus-visible-ring" href="#features">
            Contact Sales
          </a>
        </div>
      </div>
    </section>
  );
}
