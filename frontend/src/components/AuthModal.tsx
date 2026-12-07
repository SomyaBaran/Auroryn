import AuthCard from "./AuthCard";

export default function AuthModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
    return (
        <div
            className="fixed inset-0 z-[100] flex overflow-y-auto p-4 bg-black/60 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="relative m-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute -top-3 -right-3 z-20 w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-lg hover:bg-[#1a1a1a] transition duration-300 shadow-lg"
                    aria-label="Close"
                >
                    ×
                </button>
                <AuthCard onSuccess={onSuccess} />
            </div>
        </div>
    );
}