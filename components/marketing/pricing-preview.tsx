import { pricingPlans } from "./marketing-data";

export function PricingPreview() {
  return (
    <section id="pricing" className="border-y border-zinc-200 bg-zinc-50 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase text-teal-700">Pricing preview</p>
          <h2 className="mt-3 text-4xl font-semibold text-zinc-950">Plans for different stages of growth</h2>
          <p className="mt-5 text-base leading-7 text-zinc-600">
            Detailed pricing and subscription management will be added in a later phase.
          </p>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <article key={plan.name} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-zinc-950">{plan.name}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-600">{plan.description}</p>
              <p className="mt-6 text-3xl font-semibold text-zinc-950">{plan.price}</p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-600" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
