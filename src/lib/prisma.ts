import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
  const p = new PrismaClient();

  // Lightweight middleware to retry transient connection errors (helps
  // when using serverless DB poolers which sometimes close idle
  // connections). We retry a couple times for known transient errors.
  p.$use(async (params, next) => {
    const maxAttempts = 2;
    let attempt = 0;
    while (true) {
      try {
        return await next(params);
      } catch (err: any) {
        attempt++;
        const code = err?.code;
        // Prisma transient connection errors we want to retry on
        const transientCodes = ["P1017", "P1016", "P2025"];
        if (attempt <= maxAttempts && transientCodes.includes(code)) {
          // small backoff
          await new Promise((res) => setTimeout(res, 300 * attempt));
          continue;
        }
        throw err;
      }
    }
  });

  return p;
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;
