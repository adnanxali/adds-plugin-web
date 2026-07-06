import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/app/generated/prisma/client";
import { env } from "@/lib/security/env";

type PrismaGlobal = typeof globalThis & {
  prisma?: PrismaClient;
  prismaPool?: Pool;
};

const prismaGlobal = globalThis as PrismaGlobal;

const pool =
  prismaGlobal.prismaPool ??
  new Pool({
    connectionString: env.DATABASE_URL,
  });

const adapter = new PrismaPg(pool);

export const prisma =
  prismaGlobal.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  prismaGlobal.prisma = prisma;
  prismaGlobal.prismaPool = pool;
}
