import {
	BLOCKED_PATH_PATTERNS,
	CORS_DEFAULTS,
	ELYSIA_ERROR_MAP,
	RATE_LIMIT,
} from "@api/constants";
import { auth } from "@api/lib/auth";
import { env } from "@api/lib/env";
import { AppError } from "@api/lib/errors";

import { logger } from "@api/lib/logger";
import routes, {
	healthRoutes
} from "@api/routes";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { rateLimit } from "./lib/rate-limit";

/**
 * mono-tamplate Backend API
 * Elysia.js + pnpm runtime
 */
const app = new Elysia()
	// Security: Block access to sensitive files
	.onRequest(({ request, set }) => {
		const url = new URL(request.url);
		const pathname = url.pathname.toLowerCase();

		// Check if path matches any blocked pattern
		for (const pattern of BLOCKED_PATH_PATTERNS) {
			if (pattern.test(pathname)) {
				set.status = 404;
				return {
					success: false,
					error: "NOT_FOUND",
					message: "Resource not found",
				};
			}
		}
	})

	// Request ID & Logging Middleware
	.derive(({ request, headers }) => {
		const requestId =
			(headers["x-request-id"] as string) || crypto.randomUUID();
		const startTime = Date.now();

		const method = request.method;
		const url = new URL(request.url);

		logger.info(
			{ requestId, method, path: url.pathname },
			`[REQUEST] ${method} ${url.pathname}`,
		);

		return { requestId, startTime };
	})

	// Add request ID to response headers & Log Response
	.onAfterHandle(({ request, set, requestId, startTime }) => {
		// Set Header
		set.headers["x-request-id"] = requestId;

		// Log Response
		if (requestId && startTime) {
			const duration = Date.now() - startTime;
			const method = request.method;
			const url = new URL(request.url);
			const status = set.status;

			logger.info(
				{ requestId, method, path: url.pathname, status, duration },
				`[RESPONSE] ${method} ${url.pathname} ${status} (${duration}ms)`,
			);
		}
	})

	// CORS configuration
	.use(
		cors({
			origin: env.CORS_ORIGIN,
			...CORS_DEFAULTS,
		}),
	)

	// Global error handler - Standard API Response Format
	.onError(({ error, code, set, requestId }) => {
		// Handle custom AppError instances
		if (error instanceof AppError) {
			set.status = error.status;
			const err = error;
			logger.error(
				{ requestId, code: err.code, error: err },
				`[ERROR] ${err.code || "UNKNOWN"}: ${err.message}`,
			);

			// Standard API response format
			return {
				success: false,
				error: err.code || "INTERNAL_ERROR",
				message: err.message || "An unexpected error occurred",
				...(err.details && { details: err.details }),
				...(requestId && { requestId }),
			};
		}

		// Handle Elysia built-in errors
		// Special handling for VALIDATION errors to extract user-friendly messages
		// Handle Elysia built-in errors
		// Special handling for VALIDATION errors to extract user-friendly messages
		if (code === "VALIDATION" && error) {
			set.status = 400;

			// Define an index signature to allow safe dynamic property access without using 'any'
			const errorObj = error as Record<string, unknown> & {
				all?: Array<{ summary?: string; path?: string }>;
				errors?: Array<{ summary?: string; path?: string }>;
				summary?: string;
				message?: string;
				property?: string;
				value?: unknown;
				validator?: {
					Errors?: (value: unknown) => Array<{ message?: string }>;
				};
			};

			let message = "Validation failed";

			// Elysia validation errors can have different structures
			// Try to extract user-friendly message
			try {
				// Check if it's an Error object with all property
				if (
					errorObj.all &&
					Array.isArray(errorObj.all) &&
					errorObj.all.length > 0
				) {
					const firstError = errorObj.all[0];
					// Added optional chaining (?.) to fix 'firstError' is possibly 'undefined'
					if (firstError?.summary) {
						message = String(firstError.summary)
							.replace(
								/Expected property '(\w+)' to be (\w+) but found: undefined/g,
								"'$1' field is required",
							)
							.replace(
								/Property '(\w+)' is missing/g,
								"'$1' field is required",
							);
					} else if (firstError?.path) {
						const fieldName = String(firstError.path).replace(/^\//, "");
						message = `'${fieldName}' field is required`;
					}
				}
				// Check for errors array
				else if (
					errorObj.errors &&
					Array.isArray(errorObj.errors) &&
					errorObj.errors.length > 0
				) {
					const firstError = errorObj.errors[0];
					if (firstError?.summary && typeof firstError.summary === "string") {
						message = firstError.summary
							.replace(
								/Expected property '(\w+)' to be (\w+) but found: undefined/g,
								"'$1' field is required",
							)
							.replace(
								/Property '(\w+)' is missing/g,
								"'$1' field is required",
							);
					} else if (firstError?.path) {
						const fieldName = firstError.path.replace(/^\//, "");
						message = `'${fieldName}' field is required`;
					}
				}
				// Check for direct summary
				else if (errorObj.summary && typeof errorObj.summary === "string") {
					message = errorObj.summary
						.replace(
							/Expected property '(\w+)' to be (\w+) but found: undefined/g,
							"'$1' field is required",
						)
						.replace(/Property '(\w+)' is missing/g, "'$1' field is required");
				}
				// Check for message that's not JSON
				else if (
					errorObj.message &&
					typeof errorObj.message === "string" &&
					!errorObj.message.startsWith("{")
				) {
					message = errorObj.message;
				}
				// Check for property path
				else if (errorObj.property) {
					const propertyPath = errorObj.property
						.replace(/^\//, "")
						.replace(/\//g, ".");
					message = `'${propertyPath}' field is required`;
				}
				// Try to get from validator property safely using optional chaining
				else if (typeof errorObj.validator?.Errors === "function") {
					const errors = [...errorObj.validator.Errors(errorObj.value)];
					if (errors.length > 0 && errors[0]?.message) {
						message = String(errors[0].message);
					}
				}
			} catch {
				// If parsing fails, use default message
				message = "Invalid request data";
			}

			logger.error(
				{ requestId, error: message },
				`[ERROR] VALIDATION: ${message}`,
			);

			return {
				success: false,
				error: "VALIDATION_ERROR",
				message,
				...(requestId && { requestId }),
			};
		}

		const errorInfo = ELYSIA_ERROR_MAP[code] || {
			status: 500,
			error: "INTERNAL_ERROR",
			message: "An unexpected error occurred",
		};

		set.status = errorInfo.status;

		// Get error message safely
		const errorMessage =
			error && typeof error === "object" && "message" in error
				? String(error.message)
				: "Unknown error";

		logger.error(
			{ requestId, code, error: errorMessage },
			`[ERROR] ${code}: ${errorMessage}`,
		);

		// Don't expose internal error details in production
		const message =
			env.NODE_ENV === "production" ? errorInfo.message : errorMessage;

		// Standard API response format
		return {
			success: false,
			error: errorInfo.error,
			message,
			...(requestId && { requestId }),
		};
	})

	.use(healthRoutes)

	// Better-auth must be mounted FIRST using .mount() to avoid body parsing conflicts
	.mount(auth.handler)

	.group("/api", (app) =>
		app
			// Apply rate limiting to API routes (excludes Better Auth /api/auth/*)
			.use(
				rateLimit({
					duration: RATE_LIMIT.GLOBAL.duration,
					max: RATE_LIMIT.GLOBAL.max,
				}),
			)
			.use(routes),
	)

	// Root endpoint
	.get(
		"/",
		() => ({
			success: true,
			data: {
				name: `${env.APP_NAME} API`,
				version: "1.0.0",
				documentation: "/openapi",
			},
		}),
		{
			detail: {
				tags: ["Health"],
				summary: "API Root",
				description:
					"Returns basic API information and links to documentation.",
				responses: {
					200: {
						description: "API information",
						content: {
							"application/json": {
								example: {
									success: true,
									data: {
										name: `${env.APP_NAME} API`,
										version: "1.0.0",
										documentation: "/openapi",
									},
								},
							},
						},
					},
				},
			},
		},
	)

	// Start server
	.listen(env.PORT);

// Export type for Eden Treaty (type-safe client)
export type App = typeof app;

// Startup message
console.log(`
\x1b[36m╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🚀 ${env.APP_NAME} API Server                                   ║
║                                                            ║
║   Local:        http://localhost:${env.PORT}                    ║
║   Environment:  ${env.NODE_ENV.padEnd(16)}                       ║
║   OpenAPI:      http://localhost:${env.PORT}/openapi            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝\x1b[0m
`);
