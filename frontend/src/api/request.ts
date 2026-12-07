import { BACKEND_URL } from "../lib/env";

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

type ErrorBody = { error?: string; errors?: { email?: unknown; password?: unknown } };

function messageFor(path: string, status: number, body: ErrorBody | null): string {
    if (path === "/auth/signin" && status === 401) return "Wrong email or password.";
    if (body?.error === "email already exists") return "That email is already registered.";
    if (body?.errors?.email) return "Please enter a valid email address.";
    if (body?.errors?.password) return "Password must be at least 8 characters.";
    if (status === 429) return "Too many login attempts. Please wait 15 minutes and try again.";
    if (status === 401) return "Your session has expired. Log in again in a new tab, then retry.";
    if (status === 403) return "You can only change your own posts.";
    if (status === 413) return "This post is too long to save.";
    return "Something went wrong. Please try again.";
}

/** Calls the backend and throws an ApiError, with a readable message, on any failure. */
export async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = {};
    if (options.body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = token;

    let response: Response;
    try {
        response = await fetch(`${BACKEND_URL}${path}`, {
            method: options.method ?? "GET",
            headers,
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
        });
    } catch {
        throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
    }

    const data = await response.json().catch(() => null);
    if (!response.ok || data === null) {
        throw new ApiError(messageFor(path, response.status, data), response.status);
    }
    return data as T;
}
