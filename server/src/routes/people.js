import { Router } from "express";
import { requireAuth } from "../auth.js";
import { all, run } from "../db.js";
import { areFriends, findUser, friendsOf, publicUser } from "../users.js";

const router = Router();
router.use(["/users", "/friends"], requireAuth);

// Must stay above "/users/:id", or "suggestions" is read as an id.
router.get("/users/suggestions", (req, res) => {
  const rows = all(
    `SELECT * FROM users
     WHERE id != ? AND id NOT IN (SELECT friendId FROM friends WHERE userId = ?)
     ORDER BY createdAt DESC LIMIT 6`,
    req.user.id,
    req.user.id,
  );
  res.json(rows.map(publicUser));
});

router.get("/users/:id", (req, res) => {
  const user = findUser(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const visibleEmail =
    user.id === req.user.id || areFriends(req.user.id, user.id);
  res.json({
    ...publicUser(user),
    ...(visibleEmail && { email: user.email }),
    friends: friendsOf(user.id).map(publicUser),
  });
});

// There is no accept/decline screen yet, so adding a friend is immediate.
router.post("/friends/:id", (req, res) => {
  const other = findUser(req.params.id);
  if (!other || other.id === req.user.id) {
    return res.status(404).json({ message: "User not found" });
  }
  const sql = "INSERT OR IGNORE INTO friends (userId, friendId) VALUES (?, ?)";
  run(sql, req.user.id, other.id);
  run(sql, other.id, req.user.id);
  res.status(201).json(publicUser(other));
});

export default router;
