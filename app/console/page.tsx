import { AdConsole } from "@/components/console/ad-console";
import { listAdsService } from "@/services/v2/ads.service";

export default async function ConsolePage() {
  const ads = await listAdsService({});
  const initialAds = ads.map((ad) => ({
    ...ad,
    createdAt: ad.createdAt.toISOString(),
    updatedAt: ad.updatedAt.toISOString(),
    startDate: ad.startDate?.toISOString() ?? null,
    endDate: ad.endDate?.toISOString() ?? null,
  }));

  return <AdConsole initialAds={initialAds} />;
}
