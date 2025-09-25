# SimplExpress

A modern, type-safe Express.js framework built with Bun runtime featuring automatic route discovery, path prefixing, and built-in authentication.

## ✨ Features

- 🔍 **Automatic Route Discovery** - File-based routing with directory structure prefixing
- 🔐 **Built-in Authentication** - HTTP Basic Auth with static users or custom validation
- 📝 **TypeScript First** - Fully typed with strict validation using Zod schemas
- 🎨 **Beautiful Logging** - Colored console output with configurable levels
- ⚡ **Bun Runtime** - Fast JavaScript runtime with native TypeScript support
- 🛠️ **Developer Experience** - Auto-formatting, linting, and hot reload

## 🚀 Quick Start

### Installation

```bash
# Clone and install
bun install

# Start development server
bun run dev

# Start production server
bun run start
```

### Your First Route

Create a route file in `src/routes/`:

```typescript
// src/routes/hello.ts
import type { Request, Response } from "express";
import { RouteHandler } from "@/core/route-handler";

const handleHello = (req: Request, res: Response): void => {
    res.json({
        message: "Hello World!",
        timestamp: new Date().toISOString()
    });
};

export const helloRoute = new RouteHandler({
    method: "get",
    path: "/hello",
    handler: handleHello,
});
```

That's it! The route is automatically available at `http://localhost:8888/hello`

## 📁 Directory-Based Routing

Routes automatically inherit prefixes from their directory structure:

```
src/routes/
├── ping.ts              → /ping
├── v2/
│   └── ping.ts          → /v2/ping
└── api/
    └── v1/
        └── users.ts     → /api/v1/users
```

**Example:**
```typescript
// src/routes/api/v1/users.ts
export const usersRoute = new RouteHandler({
    method: "get",
    path: "/profile/:id",  // Becomes /api/v1/users/profile/:id
    handler: handleUserProfile,
});
```

## 🔐 Authentication

Add authentication to any route with built-in middleware:

### Static Users
```typescript
import { basicAuth } from "@/lib/middleware/auth";

export const adminRoute = new RouteHandler({
    method: "get",
    path: "/dashboard",
    handler: handleDashboard,
    middlewares: [
        basicAuth({
            users: { admin: "secret123", user: "password" },
            realm: "Admin Area"
        })
    ]
});
```

### Custom Validation
```typescript
export const secureRoute = new RouteHandler({
    method: "get",
    path: "/secure",
    handler: handleSecure,
    middlewares: [
        basicAuth({
            validator: async (username, password) => {
                // Your validation logic (database, API, etc.)
                const user = await getUserFromDB(username);
                return user && user.password === password;
            },
            realm: "Secure Area"
        })
    ]
});
```

### Utility Functions
```typescript
import { createStaticAuth, createCustomAuth } from "@/lib/middleware/auth";

// Quick static auth
const authMiddleware = createStaticAuth({ admin: "pass" });

// Quick custom auth
const customAuth = createCustomAuth(validateUser);
```

## 🛠️ Available Commands

```bash
bun run dev          # Development with hot reload
bun run start        # Production server
bun run build        # Type check
bun run lint         # Code linting
bun run lint:fix     # Auto-fix linting issues
bun run typecheck    # TypeScript checking
bun run check        # Run both typecheck and lint
```

## ⚙️ Configuration

### Environment Variables

```bash
# Server
PORT=8888                    # Server port (default: 3000)
HOST=localhost               # Server host (default: localhost)

# Logging
LOG_LEVEL=DEBUG              # ERROR, WARN, INFO, DEBUG (default: INFO)
NODE_ENV=development         # development, production
```

### Project Structure

```
src/
├── core/                    # Framework core
│   ├── route-handler.ts     # Route class definition
│   └── route-discoverer.ts  # Automatic route discovery
├── lib/
│   ├── logger.ts           # Centralized logging
│   └── middleware/         # Built-in middleware
│       ├── auth.ts         # Authentication
│       ├── request-timer.ts # Request timing
│       └── http-logger.ts  # HTTP logging
├── routes/                 # Your route files (auto-discovered)
├── types/                  # TypeScript type definitions
└── server.ts              # Application entry point
```

## 📝 Route Handler API

```typescript
interface RouteConfig {
    method: "get" | "post" | "put" | "delete" | "patch" | "head" | "options";
    path: string;                              // Express.js path pattern
    handler: (req: Request, res: Response, next: NextFunction) => void;
    middlewares?: Array<MiddlewareFunction>;   // Optional middleware
}

// Usage
export const myRoute = new RouteHandler({
    method: "post",
    path: "/users/:id",
    handler: (req, res) => {
        const { id } = req.params;
        // Your handler logic
    },
    middlewares: [authMiddleware, validationMiddleware]
});
```

## 🔍 Authentication API

```typescript
interface AuthOptions {
    users?: { [username: string]: string };     // Static users
    validator?: (username, password, req) => boolean | Promise<boolean>;
    realm?: string;                             // Auth realm name
    unauthorizedMessage?: string;               // Custom 401 message
    statusCode?: number;                        // Custom status code
}
```

**Authenticated Request:**
```typescript
// Access user info in handlers
const handler = (req: AuthenticatedRequest, res: Response) => {
    const username = req.auth?.user;           // Authenticated username
    const credentials = req.auth?.credentials;  // User credentials
};
```

## 🧪 Testing

```bash
# Test unauthenticated endpoint
curl http://localhost:8888/ping

# Test authenticated endpoint
curl -u "admin:secret123" http://localhost:8888/admin/dashboard

# Test with JSON data
curl -X POST -u "user:pass" -H "Content-Type: application/json" \\
     -d '{"name":"test"}' http://localhost:8888/api/resource
```

## 📊 Logging

The framework provides structured logging with configurable levels:

```bash
# Production (INFO level)
[INFO] Starting route discovery...
[INFO] ✓ [GET] /ping (1 middleware)
[SUCCESS] Successfully registered 3 routes

# Development (DEBUG level)
LOG_LEVEL=DEBUG bun run start
[DEBUG] Loading routes from: ./src/routes/v2/ping.ts
[DEBUG] Applied prefix '/v2': /ping → /v2/ping
[DEBUG] Route created: [GET] /v2/ping (1 middleware)
```

## 🚀 Deployment

This framework is ready for production deployment with:

- **Docker**: Bun official images available
- **Serverless**: Deploy to Vercel, Netlify, or AWS Lambda
- **Traditional**: PM2, Docker containers, or direct Bun execution

## 📜 License

This project was created using `bun init` with [Bun](https://bun.com) runtime.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Run `bun run check` to ensure code quality
4. Submit a pull request

---

**Built with ❤️ using [Bun](https://bun.com) + TypeScript + Express.js**