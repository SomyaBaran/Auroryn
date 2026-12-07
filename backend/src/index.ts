import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import { Signup } from "./controllers/authControllers";
import { Signin } from "./controllers/authControllers";
import cors from "cors";
import { middleware } from "./middlewares/middleware";
import { loginLimit } from "./middlewares/loginLimit";
import { blogRouter } from "./routes/blogRoutes";
import { prisma } from "../lib/prisma";
import { initializeNeatLogs, shutdownNeatLogs } from "./lib/neatlogs";

const app = express();

// CORS comes first so the browser can also read errors from the body parser.
app.use(cors({
    origin: ["http://localhost:5173", "https://auroryn.vercel.app", "https://auroryn-eqt5.vercel.app"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
// Posts can be long; everything else keeps the small default limit.
app.use("/blog", express.json({ limit: "2mb" }), blogRouter);
app.use(express.json());

app.post("/auth/signup", Signup);
app.post("/auth/signin", loginLimit, Signin);

app.get("/check", middleware, async (req, res) => {
    //@ts-ignore
    const userId = req.userId;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            username: true,
            email: true,
            firstName: true,
            lastName: true,
        }
    });

    if (!user) {
        return res.status(404).json({
            error: "user not found"
        });
    }

    return res.json({
        msg: "Welcome to dashboard",
        user
    });
});

// Log the details here; never send them to the browser.
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    const status = err.status ?? 500;
    res.status(status).json({ error: status < 500 ? "invalid request" : "something went wrong" });
});

async function startServer() {
    await initializeNeatLogs();

    const server = app.listen(3000, () => {
        console.log("Port is listening on 3000");
    });

    const stop = async () => {
        server.close(async () => {
            await shutdownNeatLogs();
            process.exit(0);
        });
    };

    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
}

startServer().catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
});
