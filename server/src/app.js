import { createServer } from "node:http";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import { config } from "./config.js";
import accounts from "./routes/accounts.js";
import people from "./routes/people.js";
import posts from "./routes/posts.js";
import { registerSocket } from "./socket.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(cors({ origin: config.clientOrigins }));
  app.use(express.json({ limit: "5mb" })); // room for a base64 avatar
  app.use(
    "/uploads",
    express.static(config.uploadDir, {
      setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff"),
    }),
  );

  app.use("/api", accounts, people, posts);
  app.use((req, res) => res.status(404).json({ message: "Not found" }));

  // Express 5 sends errors thrown in async handlers here.
  app.use((error, req, res, next) => {
    const status = error.status || (error.name === "MulterError" ? 400 : 500);
    if (status === 500) console.error(error);
    res
      .status(status)
      .json({ message: status === 500 ? "Server error" : error.message });
  });

  const server = createServer(app);
  const io = new Server(server, { cors: { origin: config.clientOrigins } });
  registerSocket(io);
  return { server, io };
}
