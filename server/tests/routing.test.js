import test from "node:test";
import assert from "node:assert/strict";
import { Issue } from "../src/models/Issue.js";
import { User } from "../src/models/User.js";
import { pickWorker } from "../src/services/routing.js";

const worker = (name, zone = "", email = `${name}@example.com`) => new User({ name, email, zone, role: "field_worker" });

async function pick(t, workers, open = {}, zone = "Zone B - Central") {
  t.mock.method(User, "find", () => ({ sort: async () => workers }));
  t.mock.method(Issue, "aggregate", async () => workers.filter(({ name }) => open[name]).map(({ _id, name }) => ({ _id, open: open[name] })));
  return (await pickWorker({ role: "field_worker", zone }))?.name;
}

test("a new complaint goes to whoever has the fewest open ones", async (t) => {
  assert.equal(await pick(t, []), undefined);
  assert.equal(await pick(t, [worker("Asha"), worker("Bina"), worker("Chand")], { Asha: 3, Bina: 1, Chand: 2 }), "Bina");
  assert.equal(await pick(t, [worker("Asha"), worker("Bina")], { Asha: 1 }), "Bina");
  assert.equal(await pick(t, [worker("Asha"), worker("Bina")]), "Asha", "the first one when all are free");
});

test("someone from the same zone comes first, demo accounts come last", async (t) => {
  const near = worker("Near", "Zone B - Central");
  assert.equal(await pick(t, [worker("Far", "Zone A - North"), near], { Near: 9 }), "Near");
  const demo = worker("Demo", "Zone B - Central", "fieldworker@civiccare.com");
  assert.equal(await pick(t, [demo, worker("Asha")], { Asha: 5 }), "Asha");
  assert.equal(await pick(t, [demo]), "Demo");
});
