# V2 Database Gap Analysis

Remote commit `2590c1d` is the current centralized schema source of truth. This document lists advertiser-portal requirements that are missing or only partially represented. Suggested changes should be coordinated with the centralized schema owner and should be additive where possible.

| Portal Requirement | Existing Model/Field | Missing Part | Suggested Additive Change | Needed By |
|---|---|---|---|---|
| Authentication | None | No portal user account, email, password hash, role, status | Add `User` or equivalent account model with unique email and role/status fields | Client portal auth |
| Advertiser organization | `Ad.advertiserName` string | No organization/company entity or membership relationship | Add `Organization`/`Company` and membership model, then relate ads to it | Account management, ownership checks |
| Plans | None | No plan limits or pricing data | Add `Plan` or `PricingPlan` with limits/features | Pricing and plan enforcement |
| Subscription | None | No organization subscription state | Add `Subscription` linked to organization/company and plan | Billing UI, plan limits |
| Advertisement management | `Ad` | `Ad` exists but is plugin-credit focused and not linked to advertiser ownership or approval workflow | Add ownership fields and review/status fields, or create coordinated advertiser-facing extension | Ad CRUD, approvals |
| Creative metadata | `Ad.creativeType`, `Ad.creativeUrl` | No separate creative records, thumbnails, dimensions, file size, alt text | Add `AdCreative` or additive creative metadata fields | Media management |
| Campaign | None | No campaign budgets, schedules, targeting, or status | Add `Campaign` linked to advertiser-owned ads | Campaign management |
| Placement | None | No placement catalog | Add `Placement` or agreed placement enum/table | Plugin delivery targeting |
| API keys | None | No API key prefix/hash/expiry/revocation | Add `ApiKey` linked to organization/company | Plugin authentication |
| Impression tracking | `AdImpression` | Impression exists for plugin credits; lacks advertiser organization, placement, idempotent event ID | Add event ID/placement/ownership fields if needed | Analytics, event ingestion |
| Click tracking | None | No click event table | Add `Click` linked to ad/impression/campaign | CTR analytics |
| Analytics | `Ad.currentImpressions`, `AdImpression`, `CreditTransaction` | No advertiser dashboard aggregates or click metrics | Add event fields and aggregate queries after campaign model exists | Dashboard analytics |
| Audit logging | None | No audit trail | Add `AuditLog` linked to user/org/entity | Security and admin review |
| Payments/invoices | None | No payment or invoice records | Add payment-provider-neutral `Payment`/`Invoice` models when provider is selected | Billing history |

## Design Proposal

See `docs/v2-proposed-database-schema.md` for the additive schema proposal. The current recommendation is to keep the plugin-credit `Ad` model unchanged and add separate portal workflow models such as `PortalAd`, `Campaign`, and `CampaignAd`, with an optional nullable publishing link to `Ad`.
