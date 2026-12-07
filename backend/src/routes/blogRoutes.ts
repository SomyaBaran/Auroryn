import { Router } from "express";
import { type NextFunction, type Request, type Response } from "express";
import { getUserId, middleware } from "../middlewares/middleware";
import { prisma } from "../../lib/prisma";

export const blogRouter = Router();
blogRouter.post("/new", middleware, async (req: Request, res: Response) => {
    const title = req.body.title;
    const content = req.body.content;
    //@ts-ignore
    const authorId = req.userId;
    if (typeof title !== "string" || !title.trim() || !Array.isArray(content) || content.length === 0) {
        return res.status(400).json({
            error: "Title and description required"
        });
    }

    const blog = await prisma.blog.create({
        data: {
            title,
            content,
            authorId,
            published: true
        }
    });

    return res.status(201).json({
        blog
    });
});

blogRouter.get("/user-blogs", middleware, async (req: Request, res: Response) => {
    //@ts-ignore
    const authorId = req.userId;
    if (!authorId) {
        return res.status(400).json({
            error: "Unauthorized"
        });
    }

    const blogs = await prisma.blog.findMany({
        where: { authorId }
    });
    return res.status(201).json({
        blogs
    });
});

blogRouter.get("/all", async (req: Request, res: Response) => {
    const blogs = await prisma.blog.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" }
    });
    res.json({ blogs })
})

blogRouter.get("/:id", async (req: Request, res: Response) => {
    const { id } = req.params
    const blog = await prisma.blog.findUnique({
        where: { id: id as string }
    });
    // Unpublished posts are visible to their author only.
    if (!blog || (!blog.published && blog.authorId !== getUserId(req))) {
        return res.status(400).json({
            err: "blog not found"
        })
    }
    return res.status(200).json({
        blog
    });
});

/** Lets the request through only if the logged-in user wrote the post. */
const requireAuthor = async (req: Request, res: Response, next: NextFunction) => {
    const blog = await prisma.blog.findUnique({
        where: { id: req.params.id as string },
        select: { authorId: true }
    });
    if (!blog) {
        return res.status(404).json({ error: "blog not found" });
    }
    //@ts-ignore
    if (blog.authorId !== req.userId) {
        return res.status(403).json({ error: "You can only change your own posts" });
    }
    next();
};

blogRouter.put("/:id", middleware, requireAuthor, async (req: Request, res: Response) => {
    const content = req.body?.content;
    if (!Array.isArray(content) || content.length === 0) {
        return res.status(400).json({ error: "content required" });
    }
    const blog = await prisma.blog.update({
        where: { id: req.params.id as string },
        data: { content }
    });
    return res.json({ blog });
})

blogRouter.delete("/:id", middleware, requireAuthor, async (req: Request, res: Response) => {
    await prisma.blog.delete({
        where: { id: req.params.id as string }
    });
    return res.json({
        success: true
    });
})
