import { workflowSteps } from "./marketing-data";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-zinc-200 bg-zinc-50 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase text-teal-700">How it works</p>
          <h2 className="mt-3 text-4xl font-semibold text-zinc-950">A simple flow for AI-native placements</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map((step, index) => (
            <article key={step.title} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-600 text-sm font-bold text-white">
                {index + 1}
              </div>
              <h3 className="mt-5 text-lg font-semibold text-zinc-950">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-600">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
