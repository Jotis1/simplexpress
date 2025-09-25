import type { Response } from "express";
import { RouteHandler } from "@/core/route-handler";
import { basicAuth } from "@/lib/middleware/auth";
import type { AuthenticatedRequest } from "@/types/auth.types";

const handleProtected = (req: AuthenticatedRequest, res: Response): void => {
	res.status(200).json({
		message: "This is a protected route!",
		user: req.auth?.user,
		timestamp: new Date().toISOString(),
		data: {
			secret: "Only authenticated users can see this",
			permissions: ["read", "write"],
		},
	});
};

// Example of a protected route with basic authentication
export const protectedRoute = new RouteHandler({
	method: "get",
	path: "/protected",
	handler: handleProtected,
	middlewares: [
		basicAuth({
			users: {
				admin: "secret123",
				user: "password456",
			},
			realm: "Protected Area",
			unauthorizedMessage: "Please provide valid credentials",
		}),
	],
});
