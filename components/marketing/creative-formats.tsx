import { creativeFormats } from "./marketing-data";

export function CreativeFormats() {
  return (
    <section className="bg-zinc-950 py-20 text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase text-teal-300">Creative formats</p>
          <h2 className="mt-3 text-4xl font-semibold">Aligned with the centralized schema</h2>
          <p className="mt-5 text-base leading-7 text-zinc-300">
            The current Prisma schema supports these creative types for plugin-ready ads.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {creativeFormats.map((format) => (
            <article key={format.label} className="rounded-lg border border-white/10 bg-white/5 p-6">
              <p className="text-sm font-bold text-teal-300">{format.label}</p>
              <h3 className="mt-4 text-xl font-semibold">{format.title}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{format.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
