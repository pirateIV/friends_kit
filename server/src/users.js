import { config } from "./config.js";
import { all, get } from "./db.js";

export const fileUrl = (name) =>
  name ? `${config.publicUrl}/uploads/${name}` : "";

/** What any signed-in user may see. Never includes email or password hash. */
export const publicUser = (row) => ({
  id: row.id,
  firstName: row.firstName,
  lastName: row.lastName,
  avatar: fileUrl(row.avatar),
  location: { city: "", address: "" },
});

export const findUser = (id) => get("SELECT * FROM users WHERE id = ?", id);

export const areFriends = (a, b) =>
  Boolean(get("SELECT 1 FROM friends WHERE userId = ? AND friendId = ?", a, b));

export const friendsOf = (id) =>
  all(
    `SELECT users.* FROM friends JOIN users ON users.id = friends.friendId
     WHERE friends.userId = ? ORDER BY firstName`,
    id,
  );
