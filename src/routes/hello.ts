import type { Request, Response } from "express";
import { RouteHandler } from "@/core/route-handler";

const handleHello = (req: Request, res: Response): void => {
	const name = req.query.name as string;

	res.status(200).json({
		message: name ? `Hello, ${name}!` : "Hello World!",
		timestamp: new Date().toISOString(),
		path: req.path,
	});
};

export const helloRoute = new RouteHandler({
	method: "get",
	path: "/hello",
	handler: handleHello,
});
