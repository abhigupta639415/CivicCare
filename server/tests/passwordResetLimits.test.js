// In a file of its own: the limit on requests for a link counts across a whole process
import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.js";

test("demo accounts and a site without email are refused before anything is stored", async (t) => {
  const write = t.mock.method(User, "findOneAndUpdate", async () => null);
  const server = app.listen(0);
  t.after(() => server.close());
  const forgot = async (email) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Connection: "close" },
      body: JSON.stringify({ email }),
    });
    return [res.status, (await res.json()).code];
  };

  assert.deepEqual(await forgot("municipal@civiccare.com"), [400, "DEMO_ACCOUNT"]);
  env.nodeEnv = "production";
  assert.deepEqual(await forgot("asha@example.com"), [503, "NO_EMAIL"]);
  env.nodeEnv = "test";
  assert.equal(write.mock.callCount(), 0);

  await forgot("asha@example.com");
  await forgot("asha@example.com");
  await forgot("asha@example.com");
  assert.equal((await forgot("asha@example.com"))[0], 429);
});
