import type { PrismaClient } from "@/generated/prisma/client";

const demoModeMessage =
  "Database access is disabled in this database-free proof of concept.";

export const prisma = new Proxy({} as PrismaClient, {
  get() {
    throw new Error(demoModeMessage);
  },
});
