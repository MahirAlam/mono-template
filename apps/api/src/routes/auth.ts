import { auth } from "@api/lib/auth";
import { AppError } from "@api/lib/errors";
import * as userService from "@api/services/user";
import { Elysia } from "elysia";
export const betterAuthPlugin = new Elysia({
	name: "better-auth",
}).all("/api/auth/*", async ({ request }) => {
	return auth.handler(request);
});

/**
 * Protected Auth Routes - PROTECTED endpoints
 * All routes require authentication
 * Mounted at /api/user/*
 */
export const authRoutes = new Elysia({
	prefix: "/user",
})
	.derive(async ({ request: { headers } }) => {
		const session = await auth.api.getSession({ headers });

		if (!session) {
			throw new AppError("UNAUTHORIZED", "Unauthorized", 401);
		}

		return {
			user: session.user,
			session: session.session,
		};
	})
	.get("/me", async ({ user }) => {
		const fullUser = await userService.getUserById(user.id);

		if (!fullUser) {
			throw new AppError("USER_NOT_FOUND", "User not found", 404);
		}

		return { success: true, data: fullUser };
	})
	.delete("/me", async ({ user }) => {
		await userService.deleteUser(user.id);
		return { success: true, message: "Account deleted successfully" };
	});
