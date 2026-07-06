import { benefitCards } from "./marketing-data";

export function TrustMetrics() {
  return (
    <section className="bg-white py-12">
      <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {benefitCards.map((item) => (
          <article key={item.title} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-zinc-950">{item.title}</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
