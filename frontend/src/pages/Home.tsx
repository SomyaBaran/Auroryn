import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getAllPosts } from "../api/post";
import { Sidebar } from "../components/Sidebar";
import type { Blog } from "../components/PostCard";

export function Home() {
    const [posts, setPosts] = useState<Blog[]>([]);
    const [status, setStatus] = useState("Loading stories…");

    useEffect(() => {
        getAllPosts()
            .then(data => {
                setPosts(data);
                setStatus(data.length ? "" : "No stories yet.");
            })
            .catch((e: Error) => setStatus(e.message));
    }, []);

    return (
        <div className="flex bg-black min-h-screen text-white">
            <Sidebar activeNav="Home" />
            <main className="flex-1 min-w-0 px-4 pb-8 pt-16 min-[1000px]:ml-[230px] min-[1000px]:p-8">
                <h1 className="text-2xl font-bold mb-6">Home</h1>
                {status && <p className="px-4 text-[#71767b] text-[15px]">{status}</p>}
                {posts.map((post) => (
                    <Link
                        key={post.id}
                        to={`/blog/${post.id}`}
                        className="flex gap-3 px-4 py-3 border-b border-[#2f3336] hover:bg-[#080808] transition-colors cursor-pointer"
                    >
                        <p className="text-[15px] text-white mt-0.5 break-words min-w-0">
                            {post.title}
                        </p>
                    </Link>
                ))}
            </main>
        </div>
    );
}
