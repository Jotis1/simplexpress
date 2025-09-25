import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

export const HttpMethodSchema = z.enum([
	"get",
	"post",
	"put",
	"delete",
	"patch",
	"head",
	"options",
	"trace",
	"connect",
]);

export const RoutePathSchema = z
	.string({ message: "Path must be a string" })
	.min(1, { message: "Path cannot be empty" })
	.regex(/^\//, { message: "Path must start with '/'" });

export const RequestHandlerSchema = z.custom<(req: Request, res: Response, next: NextFunction) => void>();

export const MiddlewareSchema = z.custom<(req: Request, res: Response, next: NextFunction) => void>();

export const RouteConfigSchema = z.object({
	method: HttpMethodSchema,
	path: RoutePathSchema,
	handler: RequestHandlerSchema,
	middlewares: z.array(MiddlewareSchema).optional(),
});

// Legacy alias for backward compatibility
export const RouteSchema = RouteConfigSchema;
