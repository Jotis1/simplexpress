import { readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import type { Application } from "express";
import { logger } from "@/lib/logger";
import { RouteHandler } from "./route-handler";

export class RouteDiscoverer {
	private readonly allowedExtensions = [".ts", ".js"] as const;
	private readonly routesDirectory: string;

	constructor(routesDirectory = "src/routes") {
		this.routesDirectory = join(process.cwd(), routesDirectory);
	}

	public async registerRoutes(app: Application): Promise<void> {
		try {
			logger.info("Starting route discovery...");
			const routes = await this.discoverRoutes();

			if (routes.length === 0) {
				logger.warn("No routes found");
				return;
			}

			logger.info(`Found ${routes.length} route${routes.length === 1 ? "" : "s"} to register:`);

			for (const route of routes) {
				this.registerRoute(route, app);
			}

			logger.success(`Successfully registered all ${routes.length} route${routes.length === 1 ? "" : "s"}`);
		} catch (error) {
			logger.error("Failed to register routes:", error);
			throw error;
		}
	}

	private registerRoute(route: RouteHandler, app: Application): void {
		try {
			const { method, path, handler } = route.getConfig();
			const middlewares = route.getMiddlewares();

			app[method](path, ...middlewares, handler);
			logger.info(`✓ ${route.toString()}`);
		} catch (error) {
			logger.error(`✗ Failed to register route ${route.toString()}:`, error);
			throw error;
		}
	}

	private async discoverRoutes(): Promise<RouteHandler[]> {
		const fileData = await this.getRouteFilesWithPrefixes(this.routesDirectory);
		const routePromises = fileData.map(async ({ filePath, pathPrefix }) =>
			this.loadRoutesFromFile(filePath, pathPrefix),
		);
		const routeArrays = await Promise.all(routePromises);
		return routeArrays.flat();
	}

	private async loadRoutesFromFile(filePath: string, pathPrefix: string): Promise<RouteHandler[]> {
		try {
			const relativePath = filePath.replace(process.cwd(), ".");
			logger.debug(`Loading routes from: ${relativePath}`);

			const module = await import(filePath);
			const routes: RouteHandler[] = [];

			for (const [exportName, exportValue] of Object.entries(module)) {
				if (exportValue instanceof RouteHandler) {
					const originalPath = exportValue.getPath();
					// Apply path prefix to the route
					const prefixedRoute = exportValue.withPathPrefix(pathPrefix);
					routes.push(prefixedRoute);

					if (pathPrefix) {
						logger.debug(
							`  Found ${exportName}: ${originalPath} → ${prefixedRoute.getPath()} (prefix: ${pathPrefix})`,
						);
					} else {
						logger.debug(`  Found ${exportName}: ${originalPath}`);
					}
				}
			}

			if (routes.length > 0) {
				logger.debug(`  Loaded ${routes.length} route${routes.length === 1 ? "" : "s"} from ${relativePath}`);
			}

			return routes;
		} catch (error) {
			logger.error(`Error importing route file ${filePath}:`, error);
			return [];
		}
	}

	private async getRouteFilesWithPrefixes(
		directory: string,
	): Promise<Array<{ filePath: string; pathPrefix: string }>> {
		try {
			const dirents = await readdir(directory, { withFileTypes: true });
			const fileData: Array<{ filePath: string; pathPrefix: string }> = [];

			await Promise.all(
				dirents.map(async (dirent) => {
					const fullPath = join(directory, dirent.name);

					if (dirent.isDirectory()) {
						const nestedFiles = await this.getRouteFilesWithPrefixes(fullPath);
						fileData.push(...nestedFiles);
					} else if (dirent.isFile() && this.isValidFileExtension(dirent.name)) {
						const pathPrefix = this.extractPathPrefix(fullPath);
						fileData.push({ filePath: fullPath, pathPrefix });
					}
				}),
			);

			return fileData;
		} catch (error) {
			logger.error(`Error reading directory ${directory}:`, error);
			return [];
		}
	}

	private extractPathPrefix(filePath: string): string {
		// Get relative path from routes directory
		const relativePath = relative(this.routesDirectory, filePath);

		// Split by path separator and remove file name
		const pathParts = relativePath.split(sep);
		pathParts.pop(); // Remove filename

		// If no directory structure, return empty prefix
		if (pathParts.length === 0 || pathParts[0] === ".") {
			return "";
		}

		// Filter out directories wrapped in parentheses
		const filteredParts = pathParts.filter((part) => {
			return !(part.startsWith("(") && part.endsWith(")"));
		});

		// If no parts remain after filtering, return empty prefix
		if (filteredParts.length === 0) {
			return "";
		}

		// Join with '/' and ensure it starts with '/'
		const prefix = `/${filteredParts.join("/")}`;
		return prefix;
	}

	private isValidFileExtension(filename: string): boolean {
		return this.allowedExtensions.some((ext) => filename.endsWith(ext));
	}
}
