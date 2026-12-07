import type { Block } from "@blocknote/core";
import type { Blog } from "../components/PostCard";
import { request } from "./request";

export function CreatePost(title: string, content: Block[]) {
    return request<{ blog: Blog }>("/blog/new", { method: "POST", body: { title, content } });
}

export async function getUserPost() {
    const data = await request<{ blogs: Blog[] }>("/blog/user-blogs");
    return data.blogs;
}

export async function getPostById<T>(id: string) {
    const data = await request<{ blog: T }>(`/blog/${id}`);
    return data.blog;
}

export function updatePost(id: string, content: Block[]) {
    return request(`/blog/${id}`, { method: "PUT", body: { content } });
}

export function deletePost(id: string) {
    return request(`/blog/${id}`, { method: "DELETE" });
}

export async function getAllPosts() {
    const data = await request<{ blogs: Blog[] }>("/blog/all");
    return data.blogs;
}
