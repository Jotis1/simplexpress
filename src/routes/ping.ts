import type { Request, Response } from "express";
import { RouteHandler } from "@/core/route-handler";
import { getRequestTimestamp, requestTimer } from "@/lib/middleware/request-timer";

interface PingResponse {
	message: string;
	latency: number | null;
	timestamp: string;
}

const handlePing = (req: Request, res: Response): void => {
	const requestTime = getRequestTimestamp(req);
	const currentTime = Date.now();
	const latency = requestTime ? currentTime - requestTime : null;

	const response: PingResponse = {
		message: "Pong",
		latency,
		timestamp: new Date().toISOString(),
	};

	res.status(200).json(response);
};

export const pingRoute = new RouteHandler({
	method: "get",
	path: "/ping",
	handler: handlePing,
	middlewares: [requestTimer],
});

const handleHealth = (_req: Request, res: Response): void => {
	res.status(200).json({
		status: "healthy",
		uptime: process.uptime(),
		timestamp: new Date().toISOString(),
	});
};

export const healthRoute = new RouteHandler({
	method: "get",
	path: "/health",
	handler: handleHealth,
});
