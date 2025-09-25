import type { NextFunction, Request, Response } from "express";

// Basic user credentials
export interface AuthUser {
	username: string;
	password: string;
}

// Static users configuration (username -> password)
export interface StaticUsers {
	[username: string]: string;
}

// Custom validator function type
export type AuthValidator = (username: string, password: string, req: Request) => boolean | Promise<boolean>;

// Authentication options
export interface AuthOptions {
	/**
	 * Static users object where key is username and value is password
	 * Example: { admin: "password123", user: "secret" }
	 */
	users?: StaticUsers;

	/**
	 * Custom validation function for dynamic authentication
	 * Should return true for valid credentials, false otherwise
	 */
	validator?: AuthValidator;

	/**
	 * Realm name shown in browser's authentication dialog
	 * @default "Protected Area"
	 */
	realm?: string;

	/**
	 * Custom message for unauthorized access
	 * @default "Unauthorized"
	 */
	unauthorizedMessage?: string;

	/**
	 * Custom status code for unauthorized access
	 * @default 401
	 */
	statusCode?: number;
}

// Parsed credentials from Authorization header
export interface ParsedCredentials {
	username: string;
	password: string;
}

// Extended Request type with auth information
export interface AuthenticatedRequest extends Request {
	auth?: {
		user: string;
		credentials: ParsedCredentials;
	};
}

// Auth middleware function type
export type AuthMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => void | Promise<void>;
