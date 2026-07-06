# V2 API Contract

This document reflects the synchronized centralized schema from commit `2590c1d`.

## Current Status

The repository currently has a V2 health route and shared API response helpers. Client-portal APIs for authentication, advertiser account management, campaigns, billing, analytics, and plugin delivery are not implemented in this synchronized foundation.

The centralized Prisma schema currently models plugin/ad-credit data, not the full advertiser portal.

## Standard Response Envelope

Success responses:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error",
    "details": {}
  }
}
```

Route handlers must use HTTP status codes and must not return raw Prisma errors.

## Centralized Schema Models Available Today

- `Ad`
- `AdImpression`
- `CreditTransaction`
- `UserCredits`

Enums:

- `AdCreativeType`: `VIDEO`, `IMAGE`, `HTML5`
- `ImpressionStatus`: `STARTED`, `COMPLETED`, `ABANDONED`, `FRAUD_FLAGGED`
- `CreditTxType`: `EARNED_AD`, `SPENT`, `ADJUSTMENT`

## Plugin/Database Boundary

The plugin team may read and write centralized ad-credit data directly, or through future APIs if agreed later. V2 client portal work must not invent duplicate portal models locally. Missing advertiser-portal requirements are tracked in `docs/v2-database-gap-analysis.md`.

## Not Yet Contracted

The following contracts are intentionally not finalized in this branch because the centralized schema does not yet contain the required portal models:

- Advertiser authentication
- Organizations/companies
- Plans and subscriptions
- Advertiser-owned campaign CRUD
- API key management
- Plugin delivery API using advertiser-owned campaigns
- Click analytics separate from ad impressions
