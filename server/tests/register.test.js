import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.js";

test("staff create their own account with the office code only", async (t) => {
  const created = [];
  t.mock.method(User, "findOne", async () => null);
  t.mock.method(User, "create", async (fields) => {
    created.push(fields);
    return new User(fields);
  });
  const server = app.listen(0);
  t.after(() => server.close());
  const register = async (fields) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Connection: "close" },
      body: JSON.stringify({ name: "Vikas Oraon", email: "vikas@example.com", password: "secret1", ...fields }),
    });
    return { status: res.status, body: await res.json() };
  };

  assert.equal((await register({ role: "electrician", staffCode: "" })).body.code, "STAFF_CLOSED");
  env.staffSignupCode = "ranchi-office-2027";
  for (const staffCode of [undefined, "", "ranchi-office-2026", " "]) {
    assert.equal((await register({ role: "municipal_admin", staffCode })).body.code, "STAFF_CODE");
  }
  assert.equal((await register({ role: "mayor", staffCode: "ranchi-office-2027" })).status, 400);
  assert.equal(created.length, 0);

  const done = await register({ role: "electrician", staffCode: " ranchi-office-2027 " });
  assert.deepEqual([done.status, done.body.user.role, done.body.user.department], [201, "electrician", "Electrical"]);
  assert.equal((await register({})).body.user.role, "citizen", "no role means a citizen");
  assert.equal(created.some((fields) => "staffCode" in fields), false);
});
