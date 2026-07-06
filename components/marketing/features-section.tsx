import { featureCards } from "./marketing-data";

export function FeaturesSection() {
  return (
    <section id="features" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase text-teal-700">Features</p>
            <h2 className="mt-3 text-4xl font-semibold text-zinc-950">Designed for the advertiser portal roadmap</h2>
            <p className="mt-5 text-base leading-7 text-zinc-600">
              These capabilities describe the intended portal experience. Backend implementation will arrive in later phases.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {featureCards.map((feature) => (
              <article key={feature.title} className="rounded-lg border border-zinc-200 bg-zinc-50 p-5">
                <h3 className="text-base font-semibold text-zinc-950">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
