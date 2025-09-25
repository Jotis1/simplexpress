import { logger } from "@/lib/logger";
import { RouteConfigSchema } from "@/types/core.schema";
import type { RouteConfig } from "@/types/core.types";

export class RouteHandler {
	private readonly config: RouteConfig;

	constructor(config: RouteConfig, skipLogging = false) {
		try {
			this.config = RouteConfigSchema.parse(config);
			if (!skipLogging) {
				logger.debug(`Route created: ${this.toString()}`);
			}
		} catch (error) {
			logger.error(`Invalid route configuration:`, error);
			throw error;
		}
	}

	public getConfig(): RouteConfig {
		return this.config;
	}

	public getMethod(): string {
		return this.config.method.toUpperCase();
	}

	public getPath(): string {
		return this.config.path;
	}

	public getHandler() {
		return this.config.handler;
	}

	public getMiddlewares() {
		return this.config.middlewares ?? [];
	}

	public withPathPrefix(prefix: string): RouteHandler {
		if (!prefix || prefix === "/") {
			return this;
		}

		// Normalize prefix - ensure it starts with '/' and doesn't end with '/'
		const normalizedPrefix = prefix.startsWith("/") ? prefix : `/${prefix}`;
		const cleanPrefix = normalizedPrefix.endsWith("/") ? normalizedPrefix.slice(0, -1) : normalizedPrefix;

		// Create new config with prefixed path
		const originalPath = this.config.path;
		const prefixedPath = originalPath === "/" ? cleanPrefix : `${cleanPrefix}${originalPath}`;

		const newConfig: RouteConfig = {
			...this.config,
			path: prefixedPath,
		};

		logger.debug(`Applied prefix '${cleanPrefix}': ${originalPath} → ${prefixedPath}`);
		return new RouteHandler(newConfig, true); // Skip logging for prefixed routes
	}

	public toString(): string {
		const middlewareCount = this.getMiddlewares().length;
		const middlewareInfo =
			middlewareCount > 0 ? ` (${middlewareCount} middleware${middlewareCount === 1 ? "" : "s"})` : "";
		return `[${this.getMethod()}] ${this.getPath()}${middlewareInfo}`;
	}
}
