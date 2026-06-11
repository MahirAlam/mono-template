import { z } from "zod";

/**
 * pnpm automatically loads .env files in this order:
 * 1. .env.production, .env.local, .env (from current dir and parents)
 * 2. Root .env is automatically detected in monorepo
 * No manual config needed!
 */

/**
 * Environment variable validation schema
 * App will fail fast if any required env var is missing or invalid
 */
const envSchema = z.object({
	// Environment
	NODE_ENV: z
		.enum(["development", "staging", "production"])
		.default("development"),

	// Server
	PORT: z.coerce.number().default(3001),
	CORS_ORIGIN: z.string().default("http://localhost:3000"),
	FRONTEND_URL: z.string().default("http://localhost:3000"),

	// Better Auth
	BETTER_AUTH_SECRET: z.string().optional(),
	BETTER_AUTH_URL: z.url(),

	// Database
	DATABASE_URL: z.url(),

	// OAuth (optional)
	GOOGLE_CLIENT_ID: z.string().optional(),
	GOOGLE_CLIENT_SECRET: z.string().optional(),
	GITHUB_CLIENT_ID: z.string().optional(),
	GITHUB_CLIENT_SECRET: z.string().optional(),

	// Payments (optional)
	POLAR_ACCESS_TOKEN: z.string().optional(),
	POLAR_WEBHOOK_SECRET: z.string().optional(),

	// File Upload (optional)
	UPLOADTHING_TOKEN: z.string().optional(),

	// Emails
	RESEND_API_KEY: z.string().optional(),
	FROM_EMAIL: z.string().optional(),

	// Others
	APP_NAME: z.string()
});

// Validate on import - fails fast if invalid
export const env = envSchema.parse(process.env);

// Type export
export type Env = z.infer<typeof envSchema>;
