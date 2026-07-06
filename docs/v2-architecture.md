# V2 Architecture

The V2 advertiser portal uses the existing Next.js App Router project. V1 is protected and must stay isolated under `app/api/v1`.

## Current Synchronized Foundation

Remote commit `2590c1d` is the authoritative centralized database schema. It currently contains plugin/ad-credit models:

- `Ad`
- `AdImpression`
- `CreditTransaction`
- `UserCredits`

V2 foundation code provides:

- Standard API response helpers in `lib/api`
- Prisma singleton in `lib/prisma.ts`
- Environment validation in `lib/security/env.ts`
- V2 schema/type folders aligned to the centralized ad-credit model names
- `/api/v2` health route

## Intended Layering

```text
app/api/v2 route handlers
  -> schemas/v2 validation
  -> services/v2 business rules
  -> repositories/v2 database access
  -> prisma/schema.prisma centralized PostgreSQL data model
```

Do not add advertiser-portal models directly to `prisma/schema.prisma` without coordinating with the centralized schema owner. Track gaps in `docs/v2-database-gap-analysis.md` first.

## Protected V1 Boundary

Never edit, move, format, or import into `app/api/v1`. V2 code should not depend on V1 implementation files. The empty V1 route currently blocks Next type checking/build and is owned by the V1/plugin team.

## Shared Coordination Points

Coordinate before editing:

- `prisma/schema.prisma`
- `prisma/migrations/*`
- `package.json`
- `pnpm-lock.yaml`
- `app/layout.tsx`
- `app/globals.css`
- `types/v2/*`
- `docs/v2-api-contract.md`
