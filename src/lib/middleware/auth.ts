import type { Response } from "express";
import { logger } from "@/lib/logger";
import type { AuthenticatedRequest, AuthMiddleware, AuthOptions, ParsedCredentials } from "@/types/auth.types";

/**
 * Parse Basic Auth header and extract credentials
 */
const parseAuthHeader = (authHeader: string): ParsedCredentials | null => {
	try {
		// Remove "Basic " prefix
		const encoded = authHeader.replace(/^Basic\s+/i, "");

		// Decode base64
		const decoded = Buffer.from(encoded, "base64").toString("utf-8");

		// Split username:password
		const colonIndex = decoded.indexOf(":");
		if (colonIndex === -1) {
			return null;
		}

		const username = decoded.substring(0, colonIndex);
		const password = decoded.substring(colonIndex + 1);

		return { username, password };
	} catch (error) {
		logger.debug("Failed to parse auth header:", error);
		return null;
	}
};

/**
 * Validate credentials using static users or custom validator
 */
const validateCredentials = async (
	credentials: ParsedCredentials,
	options: AuthOptions,
	req: AuthenticatedRequest,
): Promise<boolean> => {
	const { username, password } = credentials;

	// Use custom validator if provided
	if (options.validator) {
		try {
			return await options.validator(username, password, req);
		} catch (error) {
			logger.error("Auth validator error:", error);
			return false;
		}
	}

	// Use static users if provided
	if (options.users) {
		return options.users[username] === password;
	}

	// No validation method provided
	logger.warn("No validation method provided for basic auth");
	return false;
};

/**
 * Send unauthorized response
 */
const sendUnauthorized = (res: Response, realm: string, message: string, statusCode: number): void => {
	res.set("WWW-Authenticate", `Basic realm="${realm}"`);
	res.status(statusCode).json({
		error: "Unauthorized",
		message,
		statusCode,
	});
};

/**
 * Create a basic authentication middleware
 */
export const basicAuth = (options: AuthOptions): AuthMiddleware => {
	// Validate options
	if (!options.users && !options.validator) {
		throw new Error("basicAuth requires either 'users' or 'validator' option");
	}

	const { realm = "Protected Area", unauthorizedMessage = "Authentication required", statusCode = 401 } = options;

	return async (req: AuthenticatedRequest, res, next) => {
		try {
			const authHeader = req.headers.authorization;

			// Check if Authorization header exists
			if (!authHeader || !authHeader.startsWith("Basic ")) {
				logger.debug(`Auth required for ${req.method} ${req.path} - no auth header`);
				return sendUnauthorized(res, realm, unauthorizedMessage, statusCode);
			}

			// Parse credentials
			const credentials = parseAuthHeader(authHeader);
			if (!credentials) {
				logger.debug(`Auth failed for ${req.method} ${req.path} - invalid auth header`);
				return sendUnauthorized(res, realm, "Invalid credentials format", statusCode);
			}

			// Validate credentials
			const isValid = await validateCredentials(credentials, options, req);
			if (!isValid) {
				logger.debug(`Auth failed for ${req.method} ${req.path} - user: ${credentials.username}`);
				return sendUnauthorized(res, realm, "Invalid username or password", statusCode);
			}

			// Authentication successful - attach user info to request
			req.auth = {
				user: credentials.username,
				credentials,
			};

			logger.debug(`Auth success for ${req.method} ${req.path} - user: ${credentials.username}`);
			next();
		} catch (error) {
			logger.error("Basic auth middleware error:", error);
			return sendUnauthorized(res, realm, "Authentication error", 500);
		}
	};
};

/**
 * Utility to create quick auth middleware with static users
 */
export const createStaticAuth = (users: Record<string, string>, realm = "Protected Area") => {
	return basicAuth({ users, realm });
};

/**
 * Utility to create auth middleware with custom validator
 */
export const createCustomAuth = (
	validator: (username: string, password: string) => boolean | Promise<boolean>,
	realm = "Protected Area",
) => {
	return basicAuth({
		validator: (username, password) => validator(username, password),
		realm,
	});
};
