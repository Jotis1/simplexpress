import type { z } from "zod";

import type {
	HttpMethodSchema,
	MiddlewareSchema,
	RequestHandlerSchema,
	RouteConfigSchema,
	RoutePathSchema,
} from "./core.schema";

export type HttpMethod = z.infer<typeof HttpMethodSchema>;
export type RoutePath = z.infer<typeof RoutePathSchema>;
export type RequestHandler = z.infer<typeof RequestHandlerSchema>;
export type MiddlewareFunction = z.infer<typeof MiddlewareSchema>;
export type RouteConfig = z.infer<typeof RouteConfigSchema>;
