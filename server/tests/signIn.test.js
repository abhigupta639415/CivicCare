import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.js";
import { signToken } from "../src/middleware/auth.js";

const PERSON = { name: "Asha Devi", email: "asha@example.com" };

async function setUp(t, fields = {}) {
  const user = new User({ ...PERSON, passwordHash: await bcrypt.hash("old-password", 4), ...fields });
  const seen = { emails: [] };

  t.mock.method(User, "findOne", ({ email }) => ({ select: async () => (email === user.email ? user : null) }));
  t.mock.method(User, "findById", async (id) => (id === user.id ? user : null));
  t.mock.method(User, "updateOne", async (_query, { $unset }) => user.set(Object.fromEntries(Object.keys($unset).map((key) => [key, undefined]))));
  // Only the two queries of the reset service, answered the way MongoDB would
  t.mock.method(User, "findOneAndUpdate", async (query, { $set, $unset = {} }) => {
    const isMatch = query.email
      ? query.email === user.email && (!user.resetTokenExpires || user.resetTokenExpires < query.$or[1].resetTokenExpires.$lt)
      : query.resetTokenHash === user.resetTokenHash && user.resetTokenExpires > query.resetTokenExpires.$gt;
    if (!isMatch) return null;
    return user.set({ ...$set, ...Object.fromEntries(Object.keys($unset).map((key) => [key, undefined])) });
  });

  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (!String(url).startsWith("https://api.brevo.com")) return realFetch(url, options);
    if (seen.isMailDown) return new Response("down", { status: 500 });
    seen.emails.push({ key: options.headers["api-key"], ...JSON.parse(options.body) });
    return new Response("{}", { status: 201 });
  });
  env.brevoApiKey = "test-key";
  env.mailFrom = "CivicCare <sender@example.com>";
  env.appUrl = "https://civic.example";

  const server = app.listen(0);
  t.after(() => {
    server.close();
    env.brevoApiKey = "";
    env.nodeEnv = "test";
  });
  const post = async (path, body, headers = {}) => {
    const res = await realFetch(`http://127.0.0.1:${server.address().port}/api/auth/${path}`, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Connection: "close", ...headers },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  // The email goes out after the answer
  const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
  return { user, seen, post, settle };
}

const getToken = (email) => email.textContent.match(/reset-password#([0-9a-f]{64})/)[1];

test("each account logs in only under its own role", async (t) => {
  const { user, post } = await setUp(t);
  const login = (role, password = "old-password") => post("login", { email: user.email, password, role });

  assert.equal((await login("citizen")).status, 200);
  assert.equal((await login(undefined)).status, 200, "older versions of the site do not name a role");
  const wrong = await login("municipal_admin");
  assert.deepEqual([wrong.status, wrong.body.code, wrong.body.role, wrong.body.token], [403, "WRONG_ROLE", "citizen", undefined]);
  const guess = await login("municipal_admin", "guess");
  assert.deepEqual([guess.status, guess.body.role], [401, undefined], "a wrong password says nothing about the account");
  assert.equal((await login("mayor")).status, 400);

  const staff = ["municipal_admin", "electrician", "field_worker"];
  for (const role of staff) {
    user.role = role;
    for (const chosen of ["citizen", ...staff]) assert.equal((await login(chosen)).status, chosen === role ? 200 : 403, `${role} as ${chosen}`);
  }
});

test("a forgotten password is replaced through the emailed link, once", async (t) => {
  const { user, seen, post, settle } = await setUp(t);
  const oldSession = jwt.sign({ sub: user.id, iat: Math.floor(Date.now() / 1000) - 60 }, env.jwtSecret);
  assert.equal((await post("me", null, { Authorization: `Bearer ${oldSession}` })).status, 200);

  assert.deepEqual((await post("forgot-password", { email: "Asha@Example.com" })).body, { ok: true });
  await settle();
  const [email] = seen.emails;
  assert.deepEqual([email.key, email.sender, email.to], ["test-key", { name: "CivicCare", email: "sender@example.com" }, [{ email: user.email }]]);
  assert.match(email.textContent, /https:\/\/civic\.example\/reset-password#[0-9a-f]{64}\n/);
  const token = getToken(email);
  assert.notEqual(user.resetTokenHash, token, "only a hash is stored");

  assert.equal((await post("reset-password", { token, password: "short" })).status, 400);
  const done = await post("reset-password", { token, password: "new-password" });
  assert.deepEqual([done.status, done.body], [200, { email: user.email, role: "citizen" }]);

  assert.equal((await post("login", { email: user.email, password: "old-password" })).status, 401);
  assert.equal((await post("login", { email: user.email, password: "new-password" })).status, 200);
  assert.equal((await post("reset-password", { token, password: "another-one" })).body.code, "BAD_LINK");
  assert.equal((await post("me", null, { Authorization: `Bearer ${oldSession}` })).status, 401, "older sessions have ended");
  assert.equal((await post("me", null, { Authorization: `Bearer ${signToken(user)}` })).status, 200, "a new session works at once");
});

test("asking for a link gives nothing away and cannot be used to flood someone", async (t) => {
  const { user, seen, post, settle } = await setUp(t);
  const known = await post("forgot-password", { email: user.email });
  await settle();
  const unknown = await post("forgot-password", { email: "nobody@example.com" });
  assert.deepEqual(known, unknown);
  await post("forgot-password", { email: user.email });
  await settle();
  assert.equal(seen.emails.length, 1, "no second email straight away");
});

test("a link stops working after its time", async (t) => {
  const { user, seen, post, settle } = await setUp(t);
  await post("forgot-password", { email: user.email });
  await settle();
  user.resetTokenExpires = new Date(Date.now() - 1);
  assert.equal((await post("reset-password", { token: getToken(seen.emails[0]), password: "new-password" })).body.code, "BAD_LINK");
  for (const token of [{ $ne: null }, "", "x".repeat(64)]) {
    assert.equal((await post("reset-password", { token, password: "new-password" })).status, 400);
  }
});
