import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const missingDatabaseMessage =
  "DATABASE_URL is not set. Configure a PostgreSQL connection string to enable database queries.";

function createFallbackPrismaClient() {
  const createProxy = () =>
    new Proxy(
      {},
      {
        get: (_target, prop) => {
          if (typeof prop === "symbol") {
            return undefined;
          }

          const methodName = String(prop);

          if (["$connect", "$disconnect", "$on", "$transaction", "$use", "$extends"].includes(methodName)) {
            return async () => undefined;
          }

          if (["$executeRaw", "$executeRawUnsafe", "$queryRaw", "$queryRawUnsafe"].includes(methodName)) {
            return async () => [];
          }

          if (["findMany", "findFirst", "findUnique", "findFirstOrThrow", "findUniqueOrThrow"].includes(methodName)) {
            return async () => [];
          }

          if (methodName === "count") {
            return async () => 0;
          }

          if (["aggregate", "groupBy"].includes(methodName)) {
            return async () => [];
          }

          if (["upsert", "create", "update", "delete", "deleteMany", "updateMany", "createMany"].includes(methodName)) {
            return async () => {
              throw new Error(missingDatabaseMessage);
            };
          }

          return createProxy();
        },
      },
    );

  return createProxy() as PrismaClient;
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaConnectionString?: string;
};

const connectionString = process.env.DATABASE_URL?.trim();
const shouldUseRealPrisma = Boolean(connectionString);

const prismaClient = shouldUseRealPrisma
  ? (() => {
    const adapter = new PrismaPg({ connectionString: connectionString! });
    return new PrismaClient({ adapter });
  })()
  : createFallbackPrismaClient();

if (!globalForPrisma.prisma || globalForPrisma.prismaConnectionString !== connectionString) {
  globalForPrisma.prisma = prismaClient;
  globalForPrisma.prismaConnectionString = connectionString;
}

export const prisma = globalForPrisma.prisma;
