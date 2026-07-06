"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { apiRequest, ClientApiError } from "@/lib/api/client";
import { AD_CREATIVE_TYPES } from "@/types/v2/status";

type Ad = {
  id: string;
  title: string;
  advertiserName: string;
  creativeType: (typeof AD_CREATIVE_TYPES)[number];
  creativeUrl: string;
  targetUrl: string | null;
  durationSeconds: number;
  creditReward: number;
  isActive: boolean;
  currentImpressions: number;
  maxImpressions: number | null;
  priority: number;
  category: string | null;
  createdAt: string;
};

type AdFormState = {
  title: string;
  advertiserName: string;
  creativeType: (typeof AD_CREATIVE_TYPES)[number];
  creativeUrl: string;
  targetUrl: string;
  durationSeconds: string;
  creditReward: string;
  priority: string;
  category: string;
  maxImpressions: string;
};

const initialForm: AdFormState = {
  title: "",
  advertiserName: "",
  creativeType: "IMAGE",
  creativeUrl: "",
  targetUrl: "",
  durationSeconds: "15",
  creditReward: "10",
  priority: "0",
  category: "",
  maxImpressions: "",
};

export function AdConsole({ initialAds }: { initialAds: Ad[] }) {
  const [ads, setAds] = useState<Ad[]>(initialAds);
  const [form, setForm] = useState<AdFormState>(initialForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const activeAds = useMemo(() => ads.filter((ad) => ad.isActive).length, [ads]);
  const totalImpressions = useMemo(
    () => ads.reduce((total, ad) => total + ad.currentImpressions, 0),
    [ads],
  );

  async function loadAds() {
    setError("");
    setIsLoading(true);

    try {
      const data = await apiRequest<{ ads: Ad[] }>("/api/v2/ads");
      setAds(data.ads);
    } catch (requestError) {
      setError(
        requestError instanceof ClientApiError
          ? requestError.message
          : "Unable to load ads.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function updateField<K extends keyof AdFormState>(key: K, value: AdFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      await apiRequest<{ ad: Ad }>("/api/v2/ads", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          durationSeconds: Number(form.durationSeconds),
          creditReward: Number(form.creditReward),
          priority: Number(form.priority),
          maxImpressions: form.maxImpressions ? Number(form.maxImpressions) : null,
        }),
      });
      setForm(initialForm);
      setMessage("Ad created and stored in the centralized database.");
      await loadAds();
    } catch (requestError) {
      setError(
        requestError instanceof ClientApiError
          ? requestError.message
          : "Unable to create ad.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleAd(ad: Ad) {
    await apiRequest<{ ad: Ad }>(`/api/v2/ads/${ad.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !ad.isActive }),
    });
    await loadAds();
  }

  async function removeAd(ad: Ad) {
    await apiRequest(`/api/v2/ads/${ad.id}`, { method: "DELETE" });
    await loadAds();
  }

  async function simulateDelivery() {
    setError("");
    setMessage("");

    try {
      const delivery = await apiRequest<{ ad: Ad | null; tracking?: { impressionUrl: string }; message?: string }>(
        "/api/v2/plugin/delivery",
        {
          method: "POST",
          body: JSON.stringify({ userId: "demo-viewer" }),
        },
      );

      if (!delivery.ad) {
        setMessage(delivery.message ?? "No eligible ad found.");
        return;
      }

      await apiRequest(delivery.tracking?.impressionUrl ?? "/api/v2/plugin/events/impression", {
        method: "POST",
        body: JSON.stringify({
          userId: "demo-viewer",
          adId: delivery.ad.id,
          sessionId: `demo-${Date.now()}`,
          status: "STARTED",
          watchedSeconds: 0,
        }),
      });

      setMessage(`Delivered "${delivery.ad.title}" and recorded a demo impression.`);
      await loadAds();
    } catch (requestError) {
      setError(
        requestError instanceof ClientApiError
          ? requestError.message
          : "Unable to simulate delivery.",
      );
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link className="text-sm font-medium text-teal-700 focus-visible-ring" href="/">
              Back to landing
            </Link>
            <h1 className="mt-3 text-4xl font-semibold">Ads Console MVP</h1>
            <p className="mt-2 max-w-2xl text-zinc-600">
              Create plugin-ready ads using the centralized `Ad` model, then simulate delivery and impression recording.
            </p>
          </div>
          <button
            className="rounded-md bg-zinc-950 px-4 py-2 text-sm font-semibold text-white focus-visible-ring"
            onClick={simulateDelivery}
            type="button"
          >
            Simulate delivery
          </button>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">Total ads</p>
            <p className="mt-2 text-3xl font-semibold">{ads.length}</p>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">Active ads</p>
            <p className="mt-2 text-3xl font-semibold">{activeAds}</p>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">Impressions</p>
            <p className="mt-2 text-3xl font-semibold">{totalImpressions}</p>
          </div>
        </section>

        {message ? (
          <p className="mt-6 rounded-md border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800" role="status">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
          <form className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm" onSubmit={handleCreate}>
            <h2 className="text-xl font-semibold">Create ad</h2>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-2 text-sm font-medium">
                Title
                <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" value={form.title} onChange={(event) => updateField("title", event.target.value)} required />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Advertiser name
                <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" value={form.advertiserName} onChange={(event) => updateField("advertiserName", event.target.value)} required />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Creative type
                <select className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" value={form.creativeType} onChange={(event) => updateField("creativeType", event.target.value as AdFormState["creativeType"])}>
                  {AD_CREATIVE_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Creative URL
                <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" type="url" value={form.creativeUrl} onChange={(event) => updateField("creativeUrl", event.target.value)} required />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Target URL
                <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" type="url" value={form.targetUrl} onChange={(event) => updateField("targetUrl", event.target.value)} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium">
                  Duration seconds
                  <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" type="number" min="1" value={form.durationSeconds} onChange={(event) => updateField("durationSeconds", event.target.value)} required />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Credit reward
                  <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" type="number" min="0" value={form.creditReward} onChange={(event) => updateField("creditReward", event.target.value)} required />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium">
                  Priority
                  <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" type="number" min="0" value={form.priority} onChange={(event) => updateField("priority", event.target.value)} />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Max impressions
                  <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" type="number" min="1" value={form.maxImpressions} onChange={(event) => updateField("maxImpressions", event.target.value)} />
                </label>
              </div>
              <label className="grid gap-2 text-sm font-medium">
                Category
                <input className="rounded-md border border-zinc-300 px-3 py-2 focus-visible-ring" value={form.category} onChange={(event) => updateField("category", event.target.value)} />
              </label>
              <button className="rounded-md bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white focus-visible-ring disabled:opacity-60" disabled={isSaving} type="submit">
                {isSaving ? "Creating..." : "Create ad"}
              </button>
            </div>
          </form>

          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Ads in database</h2>
              <button className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium focus-visible-ring" onClick={loadAds} type="button">
                Refresh
              </button>
            </div>
            {isLoading ? (
              <p className="mt-6 text-sm text-zinc-500">Loading ads...</p>
            ) : ads.length === 0 ? (
              <p className="mt-6 rounded-md bg-zinc-50 p-6 text-sm text-zinc-600">No ads yet. Create one to test delivery.</p>
            ) : (
              <div className="mt-6 grid gap-4">
                {ads.map((ad) => (
                  <article key={ad.id} className="rounded-lg border border-zinc-200 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase text-teal-700">{ad.creativeType}</p>
                        <h3 className="mt-1 text-lg font-semibold">{ad.title}</h3>
                        <p className="text-sm text-zinc-600">{ad.advertiserName}</p>
                      </div>
                      <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${ad.isActive ? "bg-teal-50 text-teal-800" : "bg-zinc-100 text-zinc-600"}`}>
                        {ad.isActive ? "Active" : "Paused"}
                      </span>
                    </div>
                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                      <div><dt className="text-zinc-500">Reward</dt><dd className="font-medium">{ad.creditReward}</dd></div>
                      <div><dt className="text-zinc-500">Duration</dt><dd className="font-medium">{ad.durationSeconds}s</dd></div>
                      <div><dt className="text-zinc-500">Priority</dt><dd className="font-medium">{ad.priority}</dd></div>
                      <div><dt className="text-zinc-500">Impressions</dt><dd className="font-medium">{ad.currentImpressions}{ad.maxImpressions ? ` / ${ad.maxImpressions}` : ""}</dd></div>
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium focus-visible-ring" href={ad.creativeUrl} target="_blank" rel="noreferrer">
                        Preview creative
                      </a>
                      <button className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium focus-visible-ring" onClick={() => void toggleAd(ad)} type="button">
                        {ad.isActive ? "Pause" : "Activate"}
                      </button>
                      <button className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 focus-visible-ring" onClick={() => void removeAd(ad)} type="button">
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
