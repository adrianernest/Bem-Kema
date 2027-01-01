import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __bemPgClient?: ReturnType<typeof postgres>;
};

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return postgres(connectionString, {
    max: process.env.NODE_ENV === "production" ? 10 : 3,
    prepare: false,
  });
}

export function getDb() {
  if (!globalForDb.__bemPgClient) {
    globalForDb.__bemPgClient = createClient();
  }
  return drizzle(globalForDb.__bemPgClient, { schema });
}

export type Database = ReturnType<typeof getDb>;
export * from "./schema";
