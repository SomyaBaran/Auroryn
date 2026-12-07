import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";


/**
 * Returns the user id from a verified token, or null. This is the only place
 * the server learns who is asking. Accepts "Bearer <token>" or the bare token.
 */
export const getUserId = (req: Request): string | null => {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) {
        return null;
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id?: unknown };
        return typeof decoded.id === "string" && decoded.id ? decoded.id : null;
    } catch {
        return null;
    }
};

export const middleware = (req: Request, res: Response, next: NextFunction) => {
    if (!req.headers.authorization) {
        return res.status(401).json({
            error: "No token provided"
        });
    }

    const userId = getUserId(req);
    if (!userId) {
        return res.status(401).json({
            error: "Invalid token",
        });
    }

    //@ts-ignore
    req.userId = userId;
    next();
};
