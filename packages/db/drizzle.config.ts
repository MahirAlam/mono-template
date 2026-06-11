import { defineConfig } from "drizzle-kit";
import { getDatabaseUrl } from "./src/lib/env";
import { dbName } from "./src/lib/utils";

export default defineConfig({
	schema: "./src/schema/index.ts",
	out: "./drizzle",
	dialect: "postgresql",
	tablesFilter: [`${dbName}_*`],
	dbCredentials: {
		url: getDatabaseUrl(),
	},
});
