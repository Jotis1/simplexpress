import chalk from "chalk";

export enum LogLevel {
	ERROR = 0,
	WARN = 1,
	INFO = 2,
	DEBUG = 3,
}

class Logger {
	private readonly level: LogLevel;

	constructor(level: LogLevel = LogLevel.INFO) {
		this.level = level;
	}

	private shouldLog(level: LogLevel): boolean {
		return level <= this.level;
	}

	error(message: string, ...args: unknown[]): void {
		if (this.shouldLog(LogLevel.ERROR)) {
			// biome-ignore lint/suspicious/noConsole: Logger utility needs console access
			console.error(chalk.red("[ERROR]"), message, ...args);
		}
	}

	warn(message: string, ...args: unknown[]): void {
		if (this.shouldLog(LogLevel.WARN)) {
			// biome-ignore lint/suspicious/noConsole: Logger utility needs console access
			console.warn(chalk.yellow("[WARN]"), message, ...args);
		}
	}

	info(message: string, ...args: unknown[]): void {
		if (this.shouldLog(LogLevel.INFO)) {
			// biome-ignore lint/suspicious/noConsole: Logger utility needs console access
			console.log(chalk.blue("[INFO]"), message, ...args);
		}
	}

	debug(message: string, ...args: unknown[]): void {
		if (this.shouldLog(LogLevel.DEBUG)) {
			// biome-ignore lint/suspicious/noConsole: Logger utility needs console access
			console.log(chalk.gray("[DEBUG]"), message, ...args);
		}
	}

	success(message: string, ...args: unknown[]): void {
		if (this.shouldLog(LogLevel.INFO)) {
			// biome-ignore lint/suspicious/noConsole: Logger utility needs console access
			console.log(chalk.green("[SUCCESS]"), message, ...args);
		}
	}
}

// Parse log level from environment variable, with fallbacks
const getLogLevel = (): LogLevel => {
	const envLevel = process.env.LOG_LEVEL?.toUpperCase();

	switch (envLevel) {
		case "ERROR":
			return LogLevel.ERROR;
		case "WARN":
			return LogLevel.WARN;
		case "INFO":
			return LogLevel.INFO;
		case "DEBUG":
			return LogLevel.DEBUG;
		default:
			// Default based on NODE_ENV
			return process.env.NODE_ENV === "development" ? LogLevel.DEBUG : LogLevel.INFO;
	}
};

export const logger = new Logger(getLogLevel());
