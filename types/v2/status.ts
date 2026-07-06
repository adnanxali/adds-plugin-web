export const AD_CREATIVE_TYPES = ["VIDEO", "IMAGE", "HTML5"] as const;
export const IMPRESSION_STATUSES = ["STARTED", "COMPLETED", "ABANDONED", "FRAUD_FLAGGED"] as const;
export const CREDIT_TRANSACTION_TYPES = ["EARNED_AD", "SPENT", "ADJUSTMENT"] as const;

export type AdCreativeType = (typeof AD_CREATIVE_TYPES)[number];
export type ImpressionStatus = (typeof IMPRESSION_STATUSES)[number];
export type CreditTransactionType = (typeof CREDIT_TRANSACTION_TYPES)[number];
