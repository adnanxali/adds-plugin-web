# Adds Plugin Web

A Next.js App Router project for an advertiser/client portal and V2 ad-delivery APIs.

## Current Scope

V2 work lives under `app/api/v2` and supporting V2 folders. The legacy `app/api/v1` folder is protected and must remain unchanged.

## Documentation

- [Local development](docs/local-development.md)
- [V2 architecture](docs/v2-architecture.md)
- [V2 plugin API contract](docs/v2-api-contract.md)

## Development

Install dependencies:

```bash
pnpm install
```

Copy environment variables:

```bash
cp .env.example .env
```

Validate Prisma schema:

```bash
pnpm prisma validate
```

Run the dev server:

```bash
pnpm dev
```

Open `http://localhost:3000`.
