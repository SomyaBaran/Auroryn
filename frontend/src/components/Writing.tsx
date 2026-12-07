import { useState } from "react";
import writeIcon from "../assets/write.png";
import { Navigate, useLocation, useNavigate } from "react-router";
import AuthModal from "./AuthModal";
import { useLoggedIn } from "../hooks/useLoggedIn";

export function Writing({ openAuth = false }: { openAuth?: boolean }) {
    const navigate = useNavigate();

    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const { loggedIn, loading, refetch } = useLoggedIn();

    // The page the visitor was trying to reach before being sent to /auth.
    const from = (useLocation().state as { from?: string } | null)?.from ?? "/";

    const handleAuthClose = () => {
        setIsAuthOpen(false);
        if (openAuth) {
            navigate("/", { replace: true });
        }
    }

    const handleAuthSuccess = () => {
        setIsAuthOpen(false);
        refetch();
        if (openAuth) {
            navigate(from, { replace: true });
        }
    }

    if (loading) {
        return null;
    }
    if (openAuth && loggedIn) {
        return <Navigate to={from} replace />;
    }
    return (
        <>
            <div className="fixed top-5 gap-4 z-50 right-6 flex items-center">
                <img
                    src={writeIcon}
                    alt="write"
                    className="w-5 h-5 opacity-80 hover:opacity-100 cursor-pointer transition duration-300"
                    onClick={() => {
                        if (loggedIn) {
                            navigate("/new-story");
                        } else {
                            setIsAuthOpen(true);
                        }
                    }}
                />

                {!loggedIn && (
                    <button
                        onClick={() => setIsAuthOpen(true)}
                        className="px-4 py-1.5 rounded-md bg-[#8e0f42] hover:bg-[#61062a] text-white text-xs transition duration-300 shadow-[0_2px_8px_rgba(142,15,66,0.4)]"
                    >
                        Sign In
                    </button>
                )}
            </div>

            {(isAuthOpen || openAuth) && <AuthModal onClose={handleAuthClose} onSuccess={handleAuthSuccess} />}
        </>
    );
}