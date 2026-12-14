import { randomUUID } from "node:crypto";
import { userFromToken } from "./auth.js";
import { all, get, run } from "./db.js";
import { areFriends, friendsOf } from "./users.js";

const toMessage = (row) => ({
  id: row.id,
  sender: row.sender,
  receiver: row.receiver,
  // Deleted text stays on the server.
  message: row.status === "deleted" ? [] : JSON.parse(row.lines),
  status: row.status,
  timestamp: row.createdAt,
});

const cleanLines = (lines) => {
  if (!Array.isArray(lines)) return null;
  const clean = lines.map((line) => String(line));
  const length = clean.join("").trim().length;
  return length > 0 && length <= 4000 ? clean : null;
};

export function registerSocket(io) {
  io.use((socket, next) => {
    const user = userFromToken(socket.handshake.auth.token);
    if (!user) return next(new Error("unauthorized"));
    socket.data.userId = user.id;
    next();
  });

  // Every tab a user has open joins a room named after their id.
  const isOnline = (id) => io.sockets.adapter.rooms.has(id);
  const presence = (id, online) => ({ id, userID: id, online });
  const announce = (userId, online) => {
    for (const friend of friendsOf(userId)) {
      io.to(friend.id).emit(
        online ? "user connected" : "user disconnected",
        presence(userId, online),
      );
    }
  };

  io.on("connection", (socket) => {
    const me = socket.data.userId;
    socket.join(me);
    announce(me, true);

    for (const friend of friendsOf(me)) {
      if (isOnline(friend.id)) {
        socket.emit("user connected", presence(friend.id, true));
      }
    }

    socket.emit(
      "previousMessages",
      all(
        "SELECT * FROM messages WHERE sender = ? OR receiver = ? ORDER BY createdAt",
        me,
        me,
      ).map(toMessage),
    );

    socket.on("private message", (payload) => {
      const lines = cleanLines(payload?.message);
      const receiver = String(payload?.receiver || "");
      if (!lines || (receiver !== me && !areFriends(me, receiver))) return;

      const row = {
        id: randomUUID(),
        sender: me, // from the token, not from the browser
        receiver,
        lines: JSON.stringify(lines),
        status: "sent",
        createdAt: new Date().toISOString(),
      };
      run(
        "INSERT INTO messages VALUES (?, ?, ?, ?, ?, ?)",
        ...Object.values(row),
      );
      io.to([me, receiver]).emit("private message", toMessage(row));
    });

    // Only the sender may change a message, and both sides are told.
    const changeOwnMessage = (id, sql, ...params) => {
      const where = "id = ? AND sender = ? AND status != 'deleted'";
      const { changes } = run(
        `UPDATE messages SET ${sql} WHERE ${where}`,
        ...params,
        String(id),
        me,
      );
      if (!changes) return;
      const row = get("SELECT * FROM messages WHERE id = ?", String(id));
      io.to([row.sender, row.receiver]).emit("message updated", toMessage(row));
    };

    socket.on("delete:message", (id) =>
      changeOwnMessage(id, "status = 'deleted', lines = '[]'"),
    );

    socket.on("edit:message", (payload) => {
      const lines = cleanLines(payload?.message);
      if (lines) {
        changeOwnMessage(payload.id, "lines = ?", JSON.stringify(lines));
      }
    });

    socket.on("disconnect", () => {
      if (!isOnline(me)) announce(me, false);
    });
  });
}
