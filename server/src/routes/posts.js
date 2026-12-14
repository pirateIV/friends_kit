import { randomUUID } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../auth.js";
import { all, get, run } from "../db.js";
import { MAX_IMAGE_BYTES, removeImage, saveImage } from "../uploads.js";
import { fileUrl } from "../users.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
});
router.use(["/posts", "/comments"], requireAuth);

const toPost = (row) => ({
  _id: row.id,
  content: row.content,
  image: fileUrl(row.image),
  createdAt: row.createdAt,
});
const findPost = (id) => get("SELECT * FROM posts WHERE id = ?", id);

router.post("/posts/create", upload.single("images"), async (req, res) => {
  const content = String(req.body.content || "").trim();
  if (content.length < 3 || content.length > 5000) {
    return res.status(400).json({ message: "Write 3 to 5000 characters" });
  }
  const image = req.file ? await saveImage(req.file.buffer) : "";
  const id = randomUUID();
  // The author is always the token's user, never a field from the form.
  run(
    "INSERT INTO posts VALUES (?, ?, ?, ?, ?)",
    id,
    req.user.id,
    content,
    image,
    new Date().toISOString(),
  );
  res.status(201).json(toPost(findPost(id)));
});

router.get("/posts/:userId", (req, res) => {
  const rows = all(
    "SELECT * FROM posts WHERE userId = ? ORDER BY createdAt DESC",
    req.params.userId,
  );
  res.json(rows.map(toPost));
});

router.delete("/posts/:id/delete", async (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (post.userId !== req.user.id) {
    return res.status(403).json({ message: "That is not your post" });
  }
  run("DELETE FROM posts WHERE id = ?", post.id);
  await removeImage(post.image);
  res.json({ _id: post.id });
});

router.post("/comments/create/:postId", (req, res) => {
  const content = String(req.body.comment || "").trim();
  if (!findPost(req.params.postId)) {
    return res.status(404).json({ message: "Post not found" });
  }
  if (!content || content.length > 2000) {
    return res.status(400).json({ message: "Write 1 to 2000 characters" });
  }
  const comment = {
    _id: randomUUID(),
    content,
    createdAt: new Date().toISOString(),
  };
  run(
    "INSERT INTO comments VALUES (?, ?, ?, ?, ?)",
    comment._id,
    req.params.postId,
    req.user.id,
    content,
    comment.createdAt,
  );
  res.status(201).json(comment);
});

router.get("/comments/:postId", (req, res) => {
  res.json(
    all(
      `SELECT id AS _id, content, createdAt FROM comments
       WHERE postId = ? ORDER BY createdAt`,
      req.params.postId,
    ),
  );
});

export default router;
