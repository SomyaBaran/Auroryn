/** Full-page notice used for loading, errors and missing pages. */
export function PageMessage({ text, showHome = false }: { text: string; showHome?: boolean }) {
    return (
        <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="text-white/60 text-[15px]">{text}</p>
            {showHome && (
                <a href="/home" className="px-5 py-2 rounded-md bg-[#8e0f42] hover:bg-[#61062a] text-white text-sm transition">
                    Go to Home
                </a>
            )}
        </div>
    );
}
