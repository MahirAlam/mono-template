/**
 * Route exports
 * Import all route modules and re-export them
 */

import Elysia from "elysia";
import { authRoutes, betterAuthPlugin } from "./auth";
import { healthRoutes } from "./health";
import { mediaRoutes } from "./media";
import { systemRoutes } from "./system";
import { uploadthingRoutes } from "./uploadthing";

const routes = new Elysia({ name: "routes" })
	.use(authRoutes)
	.use(mediaRoutes)
	.use(systemRoutes)
	.use(uploadthingRoutes);

export default routes;

export {
	authRoutes,
	betterAuthPlugin,
	healthRoutes,
	mediaRoutes,
	systemRoutes,
	uploadthingRoutes,
};
