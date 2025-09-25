import type { NextFunction, Request, Response } from "express";

const REQUEST_TIMESTAMP_HEADER = "x-request-received-at" as const;

export const requestTimer = (req: Request, _res: Response, next: NextFunction): void => {
	req.headers[REQUEST_TIMESTAMP_HEADER] = Date.now().toString();
	next();
};

export const getRequestTimestamp = (req: { headers: Record<string, unknown> }): number | null => {
	const timestamp = req.headers[REQUEST_TIMESTAMP_HEADER];
	return typeof timestamp === "string" ? Number.parseInt(timestamp, 10) : null;
};
