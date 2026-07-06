# V2 Proposed Database Schema

This proposal is for review only. It does not modify `prisma/schema.prisma`, does not create migrations, and does not apply database changes.

## 1. Existing Schema Summary

The synchronized centralized schema from `origin/main` currently supports plugin ad display and the user-credit workflow.

### `Ad` — EXISTING, UNCHANGED

Current purpose: Represents an ad unit that the plugin can display and reward credits for.

Primary key: `id String @id @default(cuid())`

Important fields:

- `title`
- `advertiserName`
- `creativeType`
- `creativeUrl`
- `targetUrl`
- `durationSeconds`
- `creditReward`
- `isActive`
- `startDate`
- `endDate`
- `maxImpressions`
- `maxImpressionsPerUser`
- `currentImpressions`
- `priority`
- `category`
- `createdAt`
- `updatedAt`

Relationships:

- `impressions AdImpression[]`

Indexes:

- `@@index([isActive, startDate, endDate])`

Enums used:

- `AdCreativeType`

Likely owner: Shared, with strong plugin-team ownership today.

Recommendation: Keep unchanged for now. Future portal models may reference it through nullable foreign keys or a publishing table/process. Do not assume it is already the advertiser portal’s canonical editable ad record.

### `AdImpression` — EXISTING, UNCHANGED

Current purpose: Tracks plugin ad viewing state and credit earning.

Primary key: `id String @id @default(cuid())`

Important fields:

- `userId`
- `adId`
- `status`
- `startedAt`
- `completedAt`
- `lastHeartbeatAt`
- `watchedSeconds`
- `creditsEarned`
- `ipAddress`
- `sessionId`
- `createdAt`

Relationships:

- `ad Ad @relation(fields: [adId], references: [id])`

Indexes:

- `@@index([userId, adId])`
- `@@index([userId, status])`

Enums used:

- `ImpressionStatus`

Likely owner: Plugin team.

Recommendation: Keep unchanged. Treat `userId` as a plugin/viewer identity until both teams confirm otherwise. Portal analytics can aggregate through `Ad` or future campaign/organization links without reinterpreting this `userId`.

### `CreditTransaction` — EXISTING, UNCHANGED

Current purpose: Ledger of credit changes tied to plugin ad viewing or manual adjustments.

Primary key: `id String @id @default(cuid())`

Important fields:

- `userId`
- `type`
- `amount`
- `balanceAfter`
- `relatedImpressionId`
- `createdAt`

Relationships:

- No Prisma foreign-key relation currently defined.

Indexes:

- `@@index([userId, createdAt])`

Enums used:

- `CreditTxType`

Likely owner: Plugin/credit-system team.

Recommendation: Keep unchanged. If future analytics need richer joins, add nullable references instead of renaming existing fields.

### `UserCredits` — EXISTING, UNCHANGED

Current purpose: Current credit balance for a plugin/viewer user.

Primary key:

- `userId String @id`

Important fields:

- `balance`
- `updatedAt`

Relationships:

- No Prisma relation currently defined.

Likely owner: Plugin/credit-system team.

Recommendation: Keep unchanged. Do not treat `userId` as a portal advertiser user ID without confirmation.

## 2. Identity-Boundary Findings

Existing `userId` fields appear in plugin-credit models:

- `AdImpression.userId`
- `CreditTransaction.userId`
- `UserCredits.userId`

The repository does not prove these represent advertiser portal users. They more likely represent viewers, external AI application users, or plugin-side identities.

Recommendation:

- Keep existing `userId` fields unchanged.
- Document them as `viewerUserId` or `externalUserId` conceptually.
- Add a separate `PortalUser` model for advertiser/admin accounts.
- Use explicit names such as `createdByPortalUserId` or `portalUserId` for portal ownership/audit fields.
- Do not add foreign keys from plugin-credit `userId` fields to `PortalUser` unless the identity systems are formally unified.

## 3. Option A vs Option B

### Option A: Extend Existing `Ad`

Possible additive fields:

- `organizationId String?`
- `createdByPortalUserId String?`
- `approvalStatus AdApprovalStatus?`
- `destinationUrl String?`
- `callToAction String?`
- `submittedAt DateTime?`
- `approvedAt DateTime?`
- `rejectedAt DateTime?`
- `rejectionReason String?`

Evaluation:

| Concern | Assessment |
|---|---|
| Compatibility risk | Moderate. Nullable fields are safe, but changing the meaning of `Ad` can blur plugin and portal ownership. |
| Nullability requirements | New columns must be nullable or have safe defaults because existing plugin ads already exist or may be created without portal ownership. |
| Migration risk | Low if additive and nullable. Higher if required organization/approval fields are introduced. |
| Plugin impact | Plugin queries may need no changes if existing fields remain unchanged. But portal lifecycle states may conflict with `isActive`. |
| Naming clarity | Mixed. `Ad` is short and plugin-friendly, but it does not express draft/review/campaign workflow. |
| Future maintainability | Acceptable for MVP if `Ad` is confirmed as the shared published ad record; risky if portal needs draft/revision workflows. |

Strengths:

- Avoids duplicate ad data.
- Keeps plugin delivery simple.
- Uses the existing display-ready fields: `creativeType`, `creativeUrl`, `targetUrl`, `durationSeconds`, `creditReward`.

Weaknesses:

- `Ad` is already tuned for plugin-credit delivery, not advertiser drafting/review.
- Draft ads, rejected ads, creative revisions, and campaign-specific variants may pollute plugin-facing fields.
- `isActive` is too coarse to represent advertiser workflow.

### Option B: Create Separate Portal Models

Possible structure:

- `PortalAd`
- `Campaign`
- `CampaignAd`
- optional `AdCreative`
- optional nullable link from `PortalAd` or `CampaignAd` to published `Ad`

Evaluation:

| Concern | Assessment |
|---|---|
| Data duplication | Moderate. Some display fields overlap with `Ad`. |
| Synchronization complexity | Moderate. Publishing must copy or map portal-approved content into plugin-ready `Ad`. |
| Plugin simplicity | High. Plugin can keep using existing `Ad` unchanged. |
| Portal flexibility | High. Drafts, approvals, campaign status, budgets, and revisions can evolve independently. |
| Ownership boundaries | Clear. Plugin owns delivery/credits; portal owns advertiser workflow. |
| Migration risk | Low. Mostly new tables, optional links to existing `Ad`. |

Strengths:

- Preserves existing plugin-credit behavior with minimal risk.
- Provides clear workflow separation between draft portal ads and published plugin ads.
- Avoids changing the meaning of existing `Ad.user`-adjacent credit data.

Weaknesses:

- Requires a publishing/synchronization step.
- Needs clear rules for when a portal ad creates or updates a plugin `Ad`.

## 4. Recommended Design

Recommend **Option B with a thin publishing link to existing `Ad`**.

Rationale:

- The current `Ad` model is tightly coupled to plugin-credit display through `durationSeconds`, `creditReward`, `currentImpressions`, and per-user impression limits.
- The portal needs drafts, reviews, campaign management, organizations, plan limits, API keys, and advertiser ownership. These concerns are not present in `Ad`.
- New portal tables are additive and avoid breaking plugin behavior.
- The plugin can continue using `Ad` while the portal controls when approved campaign content is published to `Ad`.

MVP campaign structure:

- `Campaign` should belong to one organization.
- `PortalAd` should belong to one organization.
- A campaign should support multiple portal ads through `CampaignAd`.
- `CampaignAd` may optionally point to the published plugin `Ad` using `publishedAdId String?`.

This keeps the MVP flexible without over-normalizing creative revisions.

Creative recommendation:

- Use `PortalAd` fields for single creative MVP: `creativeType`, `creativeUrl`, `targetUrl`, `callToAction`.
- Add `AdCreative` later only if multiple creatives, revisions, thumbnails, or media metadata become required.

Billing recommendation:

- Include `Plan` and `Subscription` in the first portal schema group.
- Keep `Payment` and `Invoice` as optional future models until a provider is selected.

## 5. Proposed Models

PROPOSED ADDITION:

- `PortalUser`
- `UserSession`
- `Organization`
- `OrganizationMember`
- `Plan`
- `Subscription`
- `PortalAd`
- `Campaign`
- `CampaignAd`
- `ApiKey`
- `AdClick`
- `AuditLog`

PROPOSED OPTIONAL FUTURE MODEL:

- `AdCreative`
- `Payment`
- `Invoice`

## 6. Proposed Prisma Schema Fragment

The following fragment is additive. Existing models are shown only where a nullable relation field may be proposed.

```prisma
/// EXISTING — UNCHANGED except optional future relation fields if approved.
model Ad {
  id              String         @id @default(cuid())
  title           String
  advertiserName  String
  creativeType    AdCreativeType
  creativeUrl     String
  targetUrl       String?
  durationSeconds Int
  creditReward    Int

  isActive  Boolean   @default(true)
  startDate DateTime?
  endDate   DateTime?

  maxImpressions        Int?
  maxImpressionsPerUser Int?
  currentImpressions    Int @default(0)
  priority              Int @default(0)

  category  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  impressions AdImpression[]

  /// PROPOSED OPTIONAL ADDITION if publishing link is approved.
  campaignAds CampaignAd[] @relation("PublishedPluginAd")

  @@index([isActive, startDate, endDate])
}

/// PROPOSED ADDITION
enum PortalUserRole {
  ADVERTISER
  ADMIN
}

/// PROPOSED ADDITION
enum PortalUserStatus {
  ACTIVE
  DISABLED
}

/// PROPOSED ADDITION
model PortalUser {
  id           String           @id @default(cuid())
  name         String
  email        String           @unique
  passwordHash String
  role         PortalUserRole   @default(ADVERTISER)
  status       PortalUserStatus @default(ACTIVE)
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt

  sessions    UserSession[]
  memberships OrganizationMember[]
  createdAds  PortalAd[]        @relation("PortalAdCreator")
  auditLogs   AuditLog[]

  @@index([status])
}

/// PROPOSED ADDITION
model UserSession {
  id          String     @id @default(cuid())
  portalUserId String
  tokenPrefix String
  tokenHash   String     @unique
  expiresAt   DateTime
  revokedAt   DateTime?
  createdAt   DateTime   @default(now())

  portalUser PortalUser @relation(fields: [portalUserId], references: [id], onDelete: Cascade)

  @@index([portalUserId, expiresAt])
  @@index([revokedAt])
}

/// PROPOSED ADDITION
enum OrganizationStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
}

/// PROPOSED ADDITION
model Organization {
  id        String             @id @default(cuid())
  name      String
  website   String?
  industry  String?
  status    OrganizationStatus @default(ACTIVE)
  createdAt DateTime           @default(now())
  updatedAt DateTime           @updatedAt

  members       OrganizationMember[]
  portalAds     PortalAd[]
  campaigns     Campaign[]
  apiKeys       ApiKey[]
  subscriptions Subscription[]
  auditLogs     AuditLog[]

  @@index([status])
}

/// PROPOSED ADDITION
enum OrganizationMemberRole {
  OWNER
  ADMIN
  MEMBER
}

/// PROPOSED ADDITION
model OrganizationMember {
  id             String                 @id @default(cuid())
  organizationId String
  portalUserId   String
  role           OrganizationMemberRole @default(MEMBER)
  createdAt      DateTime               @default(now())

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  portalUser   PortalUser   @relation(fields: [portalUserId], references: [id], onDelete: Cascade)

  @@unique([organizationId, portalUserId])
  @@index([portalUserId])
}

/// PROPOSED ADDITION
model Plan {
  id              String   @id @default(cuid())
  name            String   @unique
  description     String?
  monthlyPrice    Decimal  @db.Decimal(10, 2)
  yearlyPrice     Decimal  @db.Decimal(10, 2)
  adLimit         Int
  campaignLimit   Int
  impressionLimit Int
  features        Json
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  subscriptions Subscription[]

  @@index([isActive])
}

/// PROPOSED ADDITION
enum SubscriptionStatus {
  ACTIVE
  TRIALING
  PAST_DUE
  CANCELLED
  EXPIRED
}

/// PROPOSED ADDITION
enum BillingCycle {
  MONTHLY
  YEARLY
}

/// PROPOSED ADDITION
model Subscription {
  id                     String             @id @default(cuid())
  organizationId         String
  planId                 String
  status                 SubscriptionStatus @default(ACTIVE)
  billingCycle           BillingCycle       @default(MONTHLY)
  startsAt               DateTime           @default(now())
  expiresAt              DateTime?
  cancelledAt            DateTime?
  externalSubscriptionId String?
  createdAt              DateTime           @default(now())
  updatedAt              DateTime           @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  plan         Plan         @relation(fields: [planId], references: [id])

  @@index([organizationId, status])
  @@index([planId])
  @@index([externalSubscriptionId])
}

/// PROPOSED ADDITION
enum PortalAdStatus {
  DRAFT
  PENDING_REVIEW
  APPROVED
  REJECTED
  PAUSED
  ARCHIVED
}

/// PROPOSED ADDITION
model PortalAd {
  id              String         @id @default(cuid())
  organizationId  String
  createdByUserId String?
  title           String
  headline        String?
  description     String?
  creativeType    AdCreativeType
  creativeUrl     String
  targetUrl       String?
  callToAction    String?
  status          PortalAdStatus @default(DRAFT)
  submittedAt     DateTime?
  approvedAt      DateTime?
  rejectedAt      DateTime?
  rejectionReason String?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  createdBy    PortalUser?  @relation("PortalAdCreator", fields: [createdByUserId], references: [id], onDelete: SetNull)
  campaignAds  CampaignAd[]

  @@index([organizationId, status])
  @@index([createdByUserId])
}

/// PROPOSED ADDITION
enum CampaignStatus {
  DRAFT
  ACTIVE
  PAUSED
  COMPLETED
  ARCHIVED
}

/// PROPOSED ADDITION
model Campaign {
  id              String         @id @default(cuid())
  organizationId  String
  name            String
  status          CampaignStatus @default(DRAFT)
  dailyBudget     Decimal?       @db.Decimal(10, 2)
  totalBudget     Decimal?       @db.Decimal(10, 2)
  startsAt        DateTime?
  endsAt          DateTime?
  placementCodes  String[]
  targetCountries String[]
  targetLanguages String[]
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  campaignAds  CampaignAd[]

  @@index([organizationId, status])
  @@index([status, startsAt, endsAt])
}

/// PROPOSED ADDITION
model CampaignAd {
  id            String   @id @default(cuid())
  campaignId    String
  portalAdId    String
  publishedAdId String?
  weight        Int      @default(1)
  createdAt     DateTime @default(now())

  campaign    Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  portalAd    PortalAd @relation(fields: [portalAdId], references: [id], onDelete: Cascade)
  publishedAd Ad?      @relation("PublishedPluginAd", fields: [publishedAdId], references: [id], onDelete: SetNull)

  @@unique([campaignId, portalAdId])
  @@index([portalAdId])
  @@index([publishedAdId])
}

/// PROPOSED ADDITION
model ApiKey {
  id             String    @id @default(cuid())
  organizationId String
  name           String
  keyPrefix      String    @unique
  keyHash        String    @unique
  lastUsedAt     DateTime?
  expiresAt      DateTime?
  revokedAt      DateTime?
  createdAt      DateTime  @default(now())

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  clicks       AdClick[]

  @@index([organizationId, revokedAt])
}

/// PROPOSED ADDITION
model AdClick {
  id           String   @id @default(cuid())
  adId         String
  impressionId String?
  apiKeyId     String?
  eventId      String   @unique
  sessionId    String?
  occurredAt   DateTime
  createdAt    DateTime @default(now())

  ad         Ad            @relation(fields: [adId], references: [id])
  impression AdImpression? @relation(fields: [impressionId], references: [id], onDelete: SetNull)
  apiKey     ApiKey?       @relation(fields: [apiKeyId], references: [id], onDelete: SetNull)

  @@index([adId, occurredAt])
  @@index([impressionId])
  @@index([apiKeyId])
}

/// PROPOSED ADDITION
model AuditLog {
  id             String   @id @default(cuid())
  organizationId String?
  portalUserId   String?
  action         String
  entityType     String
  entityId       String?
  metadata       Json?
  createdAt      DateTime @default(now())

  organization Organization? @relation(fields: [organizationId], references: [id], onDelete: SetNull)
  portalUser   PortalUser?   @relation(fields: [portalUserId], references: [id], onDelete: SetNull)

  @@index([organizationId, createdAt])
  @@index([portalUserId, createdAt])
  @@index([entityType, entityId])
}

/// PROPOSED OPTIONAL FUTURE MODEL
model AdCreative {
  id          String         @id @default(cuid())
  portalAdId  String
  creativeType AdCreativeType
  creativeUrl  String
  thumbnailUrl String?
  altText      String?
  width        Int?
  height       Int?
  fileSize     Int?
  mimeType     String?
  createdAt    DateTime @default(now())

  portalAd PortalAd @relation(fields: [portalAdId], references: [id], onDelete: Cascade)

  @@index([portalAdId])
}
```

## 7. Ownership Table

| Model | Primary Owner | Used By Plugin | Used By Portal | Shared Coordination Required |
|---|---|---:|---:|---|
| `Ad` | Shared/plugin today | Yes | Yes, after publishing link | Yes |
| `AdImpression` | Plugin team | Yes | Read for analytics | Yes |
| `CreditTransaction` | Plugin team | Yes | Possibly analytics only | Low |
| `UserCredits` | Plugin team | Yes | No | Low |
| `PortalUser` | Client portal team | No | Yes | Medium if identity unifies |
| `UserSession` | Client portal team | No | Yes | Low |
| `Organization` | Client portal team | Maybe via API keys | Yes | Yes |
| `OrganizationMember` | Client portal team | No | Yes | Medium |
| `Plan` | Client portal team | Maybe limits | Yes | Medium |
| `Subscription` | Client portal team | Maybe limits | Yes | Medium |
| `PortalAd` | Client portal team | No direct use | Yes | Yes, publishing to `Ad` |
| `Campaign` | Client portal team | Delivery eligibility later | Yes | Yes |
| `CampaignAd` | Shared | Plugin may use published link | Yes | Yes |
| `ApiKey` | Client portal team | Yes | Yes | Yes |
| `AdClick` | Shared | Yes | Yes | Yes |
| `AuditLog` | Client portal team | No | Yes | Low |

## 8. Migration Phases

| Migration | Models/Fields | Depends On | Plugin Impact | Portal Feature Enabled |
|---|---|---|---|---|
| 1. Portal users and organizations | `PortalUser`, `Organization`, `OrganizationMember` | None | None | Registration/account ownership |
| 2. Sessions and authentication | `UserSession` | Portal users | None | Login/logout/session revocation |
| 3. Plans and subscriptions | `Plan`, `Subscription` | Organization | Possible future limit checks | Pricing and plan state |
| 4. Portal ads and campaigns | `PortalAd`, `Campaign`, `CampaignAd`, optional `Ad.campaignAds` relation | Organization, existing `Ad` | Low if link nullable | Ad CRUD, campaign setup |
| 5. API keys | `ApiKey` | Organization | Enables authenticated plugin calls | Plugin configuration |
| 6. Click tracking | `AdClick`, optional relation from `AdImpression` | Existing `Ad`, `AdImpression`, optional `ApiKey` | Adds event storage only | CTR analytics |
| 7. Audit logs | `AuditLog` | Organization, PortalUser | None | Admin/security traceability |
| 8. Optional billing | `Payment`, `Invoice` | Subscription and chosen provider | None | Billing history |

## 9. Migration Risk Analysis

| Change | Additive? | Existing Data Risk | Plugin Risk | Rollback Complexity |
|---|---:|---|---|---|
| Add `PortalUser` | Yes | None | None | Low, drop new table before use |
| Add `UserSession` | Yes | None | None | Low |
| Add `Organization` | Yes | None | None | Low |
| Add `OrganizationMember` | Yes | None | None | Low |
| Add `Plan` | Yes | None | None | Low |
| Add `Subscription` | Yes | None | None | Low |
| Add `PortalAd` | Yes | None | None | Low |
| Add `Campaign` | Yes | None | None | Low |
| Add `CampaignAd` | Yes | None | Low if `publishedAdId` nullable | Medium due shared link |
| Add optional `Ad.campaignAds` relation | Yes | None if no required column on `Ad` | Low | Low |
| Add `ApiKey` | Yes | None | Low; plugin can adopt later | Low |
| Add `AdClick` | Yes | None | Low; plugin can write later | Low |
| Add `AuditLog` | Yes | None | None | Low |
| Add optional `AdCreative` later | Yes | None | None | Low |
| Add `Payment`/`Invoice` later | Yes | None | None | Medium due provider semantics |

Avoid in first migration:

- Required columns on `Ad`
- Renaming existing `userId` fields
- Changing enum values
- Replacing `Ad` with `PortalAd`
- Dropping plugin-credit tables

## 10. API Impact

Phase 1 enables:

- `POST /api/v2/auth/register`
- `POST /api/v2/auth/login`
- `POST /api/v2/auth/logout`
- `GET /api/v2/auth/me`

Phase 2 enables:

- Server-side session revocation and session listing

Phase 3 enables:

- `GET /api/v2/plans`
- `GET /api/v2/subscription`
- `POST /api/v2/subscription/select-plan`

Phase 4 enables:

- `POST /api/v2/ads`
- `GET /api/v2/ads`
- `GET /api/v2/ads/[id]`
- `PATCH /api/v2/ads/[id]`
- `POST /api/v2/campaigns`
- `GET /api/v2/campaigns`

Phase 5 enables:

- `POST /api/v2/api-keys`
- `GET /api/v2/api-keys`
- `DELETE /api/v2/api-keys/[id]`

Phase 6 enables:

- `POST /api/v2/plugin/events/click`
- analytics endpoints that calculate CTR

Phase 7 enables:

- audit views and admin/security review workflows

## 11. Questions Requiring Team Approval

1. Does the existing `Ad` model represent the advertiser’s primary ad record?
2. May the portal add nullable ownership fields to `Ad`, or should ownership remain in separate portal tables?
3. Are plugin `userId` values viewer identities or advertiser identities?
4. Should advertisers and plugin viewers use separate user models?
5. Can one campaign contain multiple ads?
6. Who controls ad approval?
7. Are plans organization-level or user-level?
8. Does the plugin require organization API keys?
9. Should click events reference impressions?
10. Which team owns migrations touching shared models?
