import type { AdCreativeType, ImpressionStatus } from "./status";

export type CentralizedAdSummary = {
  id: string;
  title: string;
  advertiserName: string;
  creativeType: AdCreativeType;
  creativeUrl: string;
  targetUrl?: string | null;
  durationSeconds: number;
  creditReward: number;
  isActive: boolean;
  startDate?: string | null;
  endDate?: string | null;
  maxImpressions?: number | null;
  maxImpressionsPerUser?: number | null;
  currentImpressions: number;
  priority: number;
  category?: string | null;
};

export type CentralizedAdImpressionSummary = {
  id: string;
  userId: string;
  adId: string;
  status: ImpressionStatus;
  startedAt: string;
  completedAt?: string | null;
  lastHeartbeatAt?: string | null;
  watchedSeconds: number;
  creditsEarned: number;
  sessionId?: string | null;
};
