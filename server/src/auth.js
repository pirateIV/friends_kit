import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { config } from "./config.js";
import { findUser } from "./users.js";

const scryptAsync = promisify(scrypt);
const WEEK = 7 * 24 * 60 * 60;

// Passwords: a random salt plus scrypt (a deliberately slow hash).
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

export async function checkPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = await scryptAsync(password, salt, 64);
  return timingSafeEqual(attempt, Buffer.from(hash, "hex"));
}

// Tokens: "payload.signature". Only the server can produce the signature.
const sign = (data) =>
  createHmac("sha256", config.jwtSecret).update(data).digest("base64url");

export function createToken(userId) {
  const exp = Math.floor(Date.now() / 1000) + WEEK;
  const payload = Buffer.from(JSON.stringify({ userId, exp })).toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

/** Returns the user row for a valid token, otherwise null. */
export function userFromToken(token) {
  const [payload, signature] = String(token || "").split(".");
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }

  const { userId, exp } = JSON.parse(Buffer.from(payload, "base64url"));
  if (exp < Date.now() / 1000) return null;
  return findUser(userId) || null;
}

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  req.user = userFromToken(token);
  if (!req.user) return res.status(401).json({ message: "Please log in" });
  next();
}
