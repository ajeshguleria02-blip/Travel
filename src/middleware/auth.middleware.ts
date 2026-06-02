import type { Request, Response, NextFunction } from "express";
import { auth } from "../lib/utils/auth.js";


export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {

        const authHeader = req.headers.authorization;


        if (!authHeader?.startsWith("Bearer ")) {

            res.status(401).json({
                success: false,
                message: "Unauthorized — Missing or malformed Authorization header.",
            });
            return;
        }

        // Convert Express headers to a standard Headers object for Better Auth
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === "string") {
                headers.set(key, value);
            } else if (Array.isArray(value)) {
                headers.set(key, value.join(", "));
            }
        }

        const session = await auth.api.getSession({ headers });

        if (!session?.user) {
            res.status(401).json({
                success: false,
                message: "Unauthorized — Invalid or expired token.",
            });
            return;
        }

        req.user = session?.user;
        next();
    } catch {
        res.status(401).json({
            success: false,
            message: "Unauthorized — Authentication failed.",
        });
    }
}
