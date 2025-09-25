import express from "express";
import { RouteDiscoverer } from "@/core/route-discoverer";
import { logger } from "@/lib/logger";
import { httpLogger } from "@/lib/middleware/http-logger";

interface ServerConfig {
	port: number;
	host: string;
}

class ApplicationServer {
	private readonly app: express.Application;
	private readonly config: ServerConfig;
	private readonly routeDiscoverer: RouteDiscoverer;

	constructor() {
		this.app = express();
		this.config = {
			port: Number(process.env.PORT) || 3000,
			host: process.env.HOST || "localhost",
		};
		this.routeDiscoverer = new RouteDiscoverer();
		this.setupMiddleware();
	}

	private setupMiddleware(): void {
		this.app.use(express.json({ limit: "10mb" }));
		this.app.use(httpLogger);
		this.app.use(express.urlencoded({ extended: true, limit: "10mb" }));
	}

	public async start(): Promise<void> {
		try {
			await this.routeDiscoverer.registerRoutes(this.app);

			this.app.listen(this.config.port, () => {
				logger.success(`Server running at http://${this.config.host}:${this.config.port}`);
			});
		} catch (error) {
			logger.error("Failed to start server:", error);
			process.exit(1);
		}
	}
}

const server = new ApplicationServer();
server.start().catch((error) => {
	logger.error("Unhandled server error:", error);
	process.exit(1);
});
