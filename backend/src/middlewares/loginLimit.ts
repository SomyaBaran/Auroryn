import { type Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

// Render sits behind Cloudflare, which sets this header to the visitor's address.
const clientIp = (req: Request) =>
    ipKeyGenerator(req.get("cf-connecting-ip") ?? req.ip ?? "unknown");

/** Counts failed sign-ins only, so people who get their password right are never held back. */
const failedSignIns = (limit: number, keyGenerator: (req: Request) => string) =>
    rateLimit({
        windowMs: WINDOW_MS,
        limit,
        keyGenerator,
        skipSuccessfulRequests: true,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { error: "too many attempts" },
    });

export const loginLimit = [
    // Guessing one account.
    failedSignIns(10, req => `${clientIp(req)}|${String(req.body?.email ?? "").trim().toLowerCase()}`),
    // Trying many accounts from one place.
    failedSignIns(50, clientIp),
];
