import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { io as connect } from "socket.io-client";

// Use a throwaway database. Set before the app is imported.
process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), "friendskit-"));
const { createApp } = await import("../src/app.js");

let app, base;
const sockets = [];

before(async () => {
  app = createApp();
  await new Promise((resolve) => app.server.listen(0, resolve));
  base = `http://localhost:${app.server.address().port}`;
});

after(() => {
  sockets.forEach((socket) => socket.disconnect());
  app.io.close();
  rmSync(process.env.DATA_DIR, { recursive: true, force: true });
});

const call = async (method, url, { token, body } = {}) => {
  const res = await fetch(`${base}/api${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

const signUp = async (firstName) => {
  const { body } = await call("POST", "/users", {
    body: {
      firstName,
      lastName: "Test",
      email: `${firstName}@example.com`,
      password: "Passw0rdOk",
    },
  });
  const me = await call("GET", "/protected", { token: body.token });
  return { token: body.token, id: me.body.user.id };
};

const open = (token) => {
  const socket = connect(base, { auth: { token }, autoConnect: false });
  sockets.push(socket);
  return socket;
};
const next = (socket, event) =>
  new Promise((resolve) => socket.once(event, resolve));

let ada, bob, eve;

test("sign up, log in, and reject bad credentials", async () => {
  [ada, bob, eve] = [
    await signUp("ada"),
    await signUp("bob"),
    await signUp("eve"),
  ];
  const login = (password) =>
    call("POST", "/login", { body: { email: "ADA@example.com", password } });
  assert.equal((await login("Passw0rdOk")).status, 200);
  assert.equal((await login("nope")).status, 401);
  assert.equal((await call("GET", "/protected")).status, 401);
  assert.equal(
    (await call("GET", "/protected", { token: `${ada.token}x` })).status,
    401,
  );
});

test("strangers do not see your email; friends do", async () => {
  const look = () => call("GET", `/users/${ada.id}`, { token: bob.token });
  assert.equal((await look()).body.email, undefined);
  await call("POST", `/friends/${ada.id}`, { token: bob.token });
  assert.equal((await look()).body.email, "ada@example.com");
});

test("only the author can delete a post", async () => {
  const form = new FormData();
  form.append("content", "hello world");
  const res = await fetch(`${base}/api/posts/create`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ada.token}` },
    body: form,
  });
  const { _id } = await res.json();

  const remove = (user) =>
    call("DELETE", `/posts/${_id}/delete`, { token: user.token });
  assert.equal((await remove(eve)).status, 403);
  assert.equal((await remove(ada)).status, 200);
});

test("friends can chat, strangers cannot, sender can delete", async () => {
  const a = open(ada.token);
  const b = open(bob.token);
  const ready = [next(a, "previousMessages"), next(b, "previousMessages")];
  a.connect();
  b.connect();
  await Promise.all(ready);

  const received = next(b, "private message");
  a.emit("private message", {
    message: ["hi bob"],
    sender: eve.id, // ignored by the server
    receiver: bob.id,
  });
  const message = await received;
  assert.equal(message.sender, ada.id);

  const e = open(eve.token);
  e.connect();
  await next(e, "previousMessages");
  e.emit("private message", { message: ["spam"], receiver: bob.id });
  e.emit("delete:message", message.id);

  const updated = next(b, "message updated");
  a.emit("delete:message", message.id);
  assert.deepEqual((await updated).message, []);

  const fresh = open(bob.token);
  const history = next(fresh, "previousMessages");
  fresh.connect();
  assert.equal((await history).length, 1); // eve's spam was never stored
});
