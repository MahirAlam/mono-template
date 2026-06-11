import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getDatabaseUrl } from "./lib/env";
import * as schema from "./schema/index";

const globalForDb = globalThis as unknown as {
  db: ReturnType<typeof drizzle<typeof schema>> | undefined;
};

function createDbClient() {
  const connectionString = getDatabaseUrl();
  const client = postgres(connectionString);
  return drizzle(client, { schema });
}

export const db = globalForDb.db ?? createDbClient();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;

export type * from "drizzle-orm";
export * as orm from "drizzle-orm";

export default db;
export type Database = typeof db;
