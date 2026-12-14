import { randomUUID } from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  checkPassword,
  createToken,
  hashPassword,
  requireAuth,
} from "../auth.js";
import { get, run } from "../db.js";
import { saveImage } from "../uploads.js";
import { friendsOf, publicUser } from "../users.js";

const router = Router();

// Slows down password guessing.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 });

const normalizeEmail = (email) =>
  String(email || "")
    .trim()
    .toLowerCase();
const emailTaken = (email) =>
  Boolean(get("SELECT 1 FROM users WHERE email = ?", email));
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

router.post("/users/checkEmail", limiter, (req, res) => {
  if (emailTaken(normalizeEmail(req.body.email))) {
    return res.status(409).json({ message: "Email already in use" });
  }
  res.json({ available: true });
});

router.post("/users", limiter, async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const firstName = String(req.body.firstName || "").trim();
  const lastName = String(req.body.lastName || "").trim();
  const password = String(req.body.password || "");

  if (!/^\S+@\S+\.\S+$/.test(email) || !firstName || !lastName) {
    return res.status(400).json({ message: "Name and email are required" });
  }
  if (!strongPassword.test(password)) {
    return res.status(400).json({ message: "Password is too weak" });
  }
  if (emailTaken(email)) {
    return res.status(409).json({ message: "Email already in use" });
  }

  // The signup form sends the cropped picture as a data: URL.
  const picture = String(req.body.profilePic || "").split(",")[1];
  const avatar = picture ? await saveImage(Buffer.from(picture, "base64")) : "";

  const id = randomUUID();
  run(
    `INSERT INTO users
       (id, email, passwordHash, firstName, lastName, accountType, avatar, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    email,
    await hashPassword(password),
    firstName.slice(0, 25),
    lastName.slice(0, 25),
    String(req.body.accountType || ""),
    avatar,
    new Date().toISOString(),
  );
  res.status(201).json({ token: createToken(id) });
});

router.post("/login", limiter, async (req, res) => {
  const user = get(
    "SELECT * FROM users WHERE email = ?",
    normalizeEmail(req.body.email),
  );
  const password = String(req.body.password || "");
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  res.json({ token: createToken(user.id) });
});

/** The signed-in user, in the shape the React app expects. */
router.get("/protected", requireAuth, (req, res) => {
  const { user } = req;
  const posts = get(
    "SELECT COUNT(*) AS count FROM posts WHERE userId = ?",
    user.id,
  ).count;

  res.json({
    name: `${user.firstName} ${user.lastName}`,
    user: {
      ...publicUser(user),
      email: user.email,
      friends: friendsOf(user.id).map((friend) => ({
        ...publicUser(friend),
        email: friend.email,
      })),
      posts: Array(posts).fill(null),
    },
  });
});

export default router;
