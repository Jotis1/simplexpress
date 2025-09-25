import chalk from "chalk";
import type { NextFunction, Request, Response } from "express";
import { logger as appLogger } from "@/lib/logger";

interface RequestLogData {
	method: string;
	path: string;
	status: number;
	duration: number;
}

class RequestLogger {
	private formatRequestLog({ method, path, status, duration }: RequestLogData): string {
		const statusColor = this.getStatusColor(status);
		const methodBadge = chalk.blue(`[${method.toUpperCase()}]`);
		const statusBadge = statusColor(status.toString());
		const durationText = chalk.gray(`(${duration}ms)`);

		return `${methodBadge} ${path} - ${statusBadge} ${durationText}`;
	}

	private getStatusColor(status: number) {
		if (status >= 500) return chalk.red;
		if (status >= 400) return chalk.yellow;
		if (status >= 300) return chalk.cyan;
		return chalk.green;
	}

	public middleware = (req: Request, res: Response, next: NextFunction): void => {
		const startTime = Date.now();
		const { method, path } = req;

		res.on("finish", () => {
			const requestData: RequestLogData = {
				method,
				path,
				status: res.statusCode,
				duration: Date.now() - startTime,
			};

			const logMessage = this.formatRequestLog(requestData);
			appLogger.info(logMessage);
		});

		next();
	};
}

const requestLogger = new RequestLogger();
export const httpLogger = requestLogger.middleware;
