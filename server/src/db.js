import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config.js";

mkdirSync(config.uploadDir, { recursive: true });

export const db = new DatabaseSync(path.join(config.dataDir, "friendskit.db"));

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id           TEXT PRIMARY KEY,
    email        TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    firstName    TEXT NOT NULL,
    lastName     TEXT NOT NULL,
    accountType  TEXT NOT NULL DEFAULT '',
    avatar       TEXT NOT NULL DEFAULT '',
    createdAt    TEXT NOT NULL
  );

  -- A friendship is stored twice, once in each direction.
  CREATE TABLE IF NOT EXISTS friends (
    userId   TEXT NOT NULL REFERENCES users(id),
    friendId TEXT NOT NULL REFERENCES users(id),
    PRIMARY KEY (userId, friendId)
  );

  CREATE TABLE IF NOT EXISTS posts (
    id        TEXT PRIMARY KEY,
    userId    TEXT NOT NULL REFERENCES users(id),
    content   TEXT NOT NULL,
    image     TEXT NOT NULL DEFAULT '',
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS comments (
    id        TEXT PRIMARY KEY,
    postId    TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    userId    TEXT NOT NULL REFERENCES users(id),
    content   TEXT NOT NULL,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id        TEXT PRIMARY KEY,
    sender    TEXT NOT NULL REFERENCES users(id),
    receiver  TEXT NOT NULL REFERENCES users(id),
    lines     TEXT NOT NULL, -- JSON array of strings
    status    TEXT NOT NULL DEFAULT 'sent',
    createdAt TEXT NOT NULL
  );
`);

export const get = (sql, ...params) => db.prepare(sql).get(...params);
export const all = (sql, ...params) => db.prepare(sql).all(...params);
export const run = (sql, ...params) => db.prepare(sql).run(...params);
