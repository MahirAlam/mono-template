import { pgTableCreator } from "drizzle-orm/pg-core";
import { APP_NAME } from "./env";

export const dbName = APP_NAME || "mono-tamplate"
export const createTable = pgTableCreator((name) => `${dbName}_${name}`);