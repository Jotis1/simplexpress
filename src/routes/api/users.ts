import type { Request, Response } from "express";
import { RouteHandler } from "@/core/route-handler";

// Simulated user data
const mockUsers = [
	{ id: 1, name: "John Doe", email: "john@example.com" },
	{ id: 2, name: "Jane Smith", email: "jane@example.com" },
	{ id: 3, name: "Bob Johnson", email: "bob@example.com" },
];

const handleGetUsers = (_req: Request, res: Response): void => {
	res.status(200).json({
		success: true,
		users: mockUsers,
		count: mockUsers.length,
	});
};

const handleGetUser = (req: Request, res: Response): void => {
	const userId = Number.parseInt(req.params.id || "0", 10);
	const user = mockUsers.find((u) => u.id === userId);

	if (!user) {
		res.status(404).json({
			success: false,
			message: "User not found",
		});
		return;
	}

	res.status(200).json({
		success: true,
		user,
	});
};

// This route becomes /api/users (due to directory structure)
export const usersRoute = new RouteHandler({
	method: "get",
	path: "/users",
	handler: handleGetUsers,
});

// This route becomes /api/users/:id (due to directory structure)
export const userRoute = new RouteHandler({
	method: "get",
	path: "/users/:id",
	handler: handleGetUser,
});
