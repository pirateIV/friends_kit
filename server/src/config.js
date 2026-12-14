import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const production = process.env.NODE_ENV === "production";

if (production && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set in production");
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(
    ",",
  ),
  // In development a new secret is made on every start, so you log in again.
  jwtSecret: process.env.JWT_SECRET || randomBytes(32).toString("hex"),
  dataDir: process.env.DATA_DIR || path.join(root, "data"),
  publicUrl: process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL,
};
config.publicUrl ||= `http://localhost:${config.port}`;
config.uploadDir = path.join(config.dataDir, "uploads");
