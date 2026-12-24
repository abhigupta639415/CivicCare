import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import app from "../src/app.js";
import { User } from "../src/models/User.js";
import { DEMO_USERS, getDemoPassword, upsertDemoUsers } from "../src/services/demoUsers.js";

test("demo password must be set, long enough and not a published value", () => {
  assert.throws(() => getDemoPassword(""), /SEED_DEMO_PASSWORD/);
  assert.throws(() => getDemoPassword("short"), /at least 8/);
  assert.throws(() => getDemoPassword("civiccare-demo-2025"), /published/);
  assert.throws(() => getDemoPassword("change_me_for_demo_seed"), /published/);
  assert.equal(getDemoPassword("my-own-demo-pass"), "my-own-demo-pass");
});

test("after a reset, every demo account logs in with the new password only", async (t) => {
  const store = new Map();
  const oldHash = await bcrypt.hash("old-password", 4);
  store.set("citizen@civiccare.com", new User({ ...DEMO_USERS[0], passwordHash: oldHash }));

  t.mock.method(User, "findOneAndUpdate", async ({ email }, { $set }) => {
    const user = store.get(email) || new User();
    user.set($set);
    store.set(email, user);
    return user;
  });
  t.mock.method(User, "findOne", ({ email }) => ({ select: async () => store.get(email) || null }));

  await upsertDemoUsers("my-own-demo-pass");

  const server = app.listen(0);
  t.after(() => server.close());
  const login = (email, password) =>
    fetch(`http://127.0.0.1:${server.address().port}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Connection: "close" },
      body: JSON.stringify({ email, password }),
    });

  for (const { email, role } of DEMO_USERS) {
    const res = await login(email, "my-own-demo-pass");
    assert.equal(res.status, 200, email);
    assert.equal((await res.json()).user.role, role);
  }
  assert.equal((await login("citizen@civiccare.com", "old-password")).status, 401);
});
