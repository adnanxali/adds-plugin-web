import { dashboardPreview } from "./marketing-data";

export function PortalPreview() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase text-teal-700">Portal preview</p>
          <h2 className="mt-3 text-4xl font-semibold text-zinc-950">A future dashboard for campaign clarity</h2>
          <p className="mt-5 text-base leading-7 text-zinc-600">
            This is isolated presentation data showing the planned dashboard direction. It is not connected to a backend.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 shadow-xl shadow-zinc-200/70">
          <div className="grid gap-3 sm:grid-cols-4">
            {dashboardPreview.stats.map((stat) => (
              <div key={stat.label} className="rounded-lg bg-white p-4 shadow-sm">
                <p className="text-xs font-medium text-zinc-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-semibold text-zinc-950">{stat.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-white">
            <div className="grid grid-cols-4 border-b border-zinc-200 bg-zinc-100 px-4 py-3 text-xs font-semibold uppercase text-zinc-500">
              <span>Ad</span>
              <span>Format</span>
              <span>Status</span>
              <span className="text-right">Impressions</span>
            </div>
            {dashboardPreview.recentAds.map((ad) => (
              <div key={ad.name} className="grid grid-cols-4 px-4 py-4 text-sm text-zinc-700">
                <span className="font-medium text-zinc-950">{ad.name}</span>
                <span>{ad.format}</span>
                <span>{ad.status}</span>
                <span className="text-right">{ad.impressions}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
