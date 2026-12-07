import { useCallback, useEffect, useState } from "react";
import { ApiError, request } from "../api/request";

type User = {
    id: string,
    username: string,
    email: string,
    firstName: string | null,
    lastName: string | null,
}
export function useLoggedIn() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);
    // Set when we couldn't find out, e.g. the server is down. Not the same as logged out.
    const [error, setError] = useState("");

    const checkAuth = useCallback(() => {
        const token = localStorage.getItem("token");
        const check = token ? request<{ user: User }>("/check") : Promise.resolve(null);

        return check
            .then(data => {
                setUser(data?.user ?? null);
                setError("");
            })
            .catch((e: unknown) => {
                setUser(null);
                if (e instanceof ApiError && (e.status === 401 || e.status === 404)) {
                    // Don't discard a newer login made while this check was in flight.
                    if (localStorage.getItem("token") === token) {
                        localStorage.removeItem("token");
                    }
                } else {
                    setError(e instanceof Error ? e.message : "Something went wrong.");
                }
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return { loggedIn: !!user, loading, user, error, refetch: checkAuth };
}
