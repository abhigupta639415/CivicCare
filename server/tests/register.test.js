import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { signToken } from "../src/middleware/auth.js";
import { StaffCode } from "../src/models/StaffCode.js";
import { User } from "../src/models/User.js";

/** Users and codes live in two arrays. The queries understand just what the routes ask. */
async function setUp(t) {
  const users = [];
  const codes = [];
  const fits = (query) => (doc) =>
    Object.entries(query).every(([key, want]) =>
      want?.$gt ? doc[key] > want.$gt : key === "_id" ? String(doc._id) === String(want) : (doc[key] ?? null) === want
    );
  t.mock.method(User, "findOne", async (query) => users.find(fits(query)) || null);
  t.mock.method(User, "findById", async (id) => users.find((user) => String(user._id) === id) || null);
  const createUser = t.mock.method(User, "create", async (fields) => {
    const user = new User(fields);
    users.push(user);
    return user;
  });
  t.mock.method(StaffCode, "create", async (fields) => {
    const code = new StaffCode(fields);
    await code.validate();
    codes.push(code);
    return code;
  });
  t.mock.method(StaffCode, "findOneAndUpdate", async (query, { $set }) => {
    const code = codes.find(fits(query));
    return code ? Object.assign(code, $set) : null;
  });
  t.mock.method(StaffCode, "updateOne", async (query, { $set }) => Object.assign(codes.find(fits(query)), $set));
  t.mock.method(StaffCode, "findOneAndDelete", async (query) => {
    const at = codes.findIndex(fits(query));
    return at < 0 ? null : codes.splice(at, 1)[0];
  });

  const server = app.listen(0);
  t.after(() => server.close());
  const call = async (method, path, body, user) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/${path}`, {
      method,
      headers: { "Content-Type": "application/json", Connection: "close", ...(user && { Authorization: `Bearer ${signToken(user)}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  let count = 0;
  const register = (fields) =>
    call("POST", "auth/register", { name: "Vikas Oraon", email: `person${++count}@example.com`, password: "secret1", ...fields });
  const addUser = (role) => {
    const user = new User({ name: `Some ${role}`, email: `${role}@example.com`, role, passwordHash: "x" });
    users.push(user);
    return user;
  };
  return { users, codes, call, register, addUser, createUser };
}

test("municipal officers register with the code of the website only", async (t) => {
  const { users, register } = await setUp(t);
  t.after(() => (env.staffSignupCode = ""));

  assert.equal((await register({ role: "municipal_admin", staffCode: "" })).body.code, "STAFF_CLOSED");
  env.staffSignupCode = "ranchi-office-2027";
  for (const staffCode of [undefined, "", "ranchi-office-2026", " "]) {
    assert.equal((await register({ role: "municipal_admin", staffCode })).body.code, "STAFF_CODE");
  }
  assert.equal((await register({ role: "mayor", staffCode: "ranchi-office-2027" })).status, 400);
  assert.equal((await register({ role: "electrician", staffCode: "ranchi-office-2027" })).body.code, "STAFF_CODE", "it is for officers only");
  assert.equal(users.length, 0);

  const done = await register({ role: "municipal_admin", staffCode: " ranchi-office-2027 " });
  assert.deepEqual([done.status, done.body.user.role], [201, "municipal_admin"]);
  assert.equal((await register({})).body.user.role, "citizen", "no role means a citizen");
});

test("only a municipal officer makes codes, and only for electricians and field workers", async (t) => {
  const { codes, call, addUser } = await setUp(t);
  const officer = addUser("municipal_admin");

  assert.equal((await call("POST", "staff-codes", { role: "electrician" })).status, 401);
  for (const role of ["citizen", "electrician", "field_worker"]) {
    const user = addUser(role);
    assert.equal((await call("POST", "staff-codes", { role: "electrician" }, user)).status, 403, role);
    assert.equal((await call("GET", "staff-codes", undefined, user)).status, 403, role);
  }
  for (const role of ["municipal_admin", "citizen", undefined]) {
    assert.equal((await call("POST", "staff-codes", { role }, officer)).status, 400, String(role));
  }
  assert.equal(codes.length, 0);

  const { status, body } = await call("POST", "staff-codes", { role: "electrician", name: " Vikas " }, officer);
  assert.deepEqual([status, body.code.role, body.code.name, body.code.usedAt], [201, "electrician", "Vikas", null]);
  assert.match(body.code.code, /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
  const days = (new Date(body.code.expiresAt) - Date.now()) / 86400000;
  assert.ok(days > 6.9 && days <= 7);
});

test("a code works once, for its own role, until it expires or is cancelled", async (t) => {
  const { users, codes, call, register, addUser, createUser } = await setUp(t);
  const officer = addUser("municipal_admin");
  const make = async (role) => (await call("POST", "staff-codes", { role }, officer)).body.code;
  const fails = async (fields) => assert.equal((await register(fields)).body.code, "STAFF_CODE");

  const first = await make("electrician");
  await fails({ role: "field_worker", staffCode: first.code });
  await fails({ role: "electrician", staffCode: "" });
  await fails({ role: "electrician", staffCode: "ABCD-EFGH" });

  // Neither a taken email address nor a failure in between uses it up
  assert.equal((await register({ role: "electrician", staffCode: first.code, email: officer.email })).status, 409);
  createUser.mock.mockImplementationOnce(async () => {
    throw new Error("database gone");
  });
  assert.equal((await register({ role: "electrician", staffCode: first.code })).status, 500);

  const done = await register({ role: "electrician", staffCode: ` ${first.code.toLowerCase().replace("-", " ")} ` });
  assert.deepEqual([done.status, done.body.user.role, done.body.user.department], [201, "electrician", "Electrical"]);
  assert.equal(String(codes[0].usedBy), done.body.user.id);
  await fails({ role: "electrician", staffCode: first.code });
  assert.equal((await call("DELETE", `staff-codes/${first.id}`, undefined, officer)).status, 404, "a used one stays as a record");

  const cancelled = await make("field_worker");
  assert.equal((await call("DELETE", `staff-codes/${cancelled.id}`, undefined, officer)).status, 200);
  await fails({ role: "field_worker", staffCode: cancelled.code });

  const old = await make("field_worker");
  codes.at(-1).expiresAt = new Date(Date.now() - 1000);
  await fails({ role: "field_worker", staffCode: old.code });
  assert.equal(users.length, 2);
});
