# Local Development

## Required Software

- Node.js compatible with Next.js 16
- pnpm
- PostgreSQL

## Install Dependencies

```bash
pnpm install
```

If pnpm blocks dependency build scripts, run `pnpm approve-builds` and approve only trusted packages required by the project.

## Environment Variables

Copy `.env.example` to `.env` and fill in local values. Do not commit `.env`.

Required:

- `DATABASE_URL`

Optional depending on database provider:

- `DIRECT_URL`
- `NEXT_PUBLIC_APP_URL`

## Prisma

Validate the schema:

```bash
pnpm prisma validate
```

Generate Prisma client:

```bash
pnpm prisma generate
```

The remote centralized schema includes a migration under `prisma/migrations/20260701155445_add_ads_credits_system`. Do not run destructive migrations or reset a database. Apply migrations only after confirming the target database is a safe development database.

```bash
pnpm prisma migrate dev
```

## Start the App

```bash
pnpm dev
```

The app should be available at `http://localhost:3000`.
