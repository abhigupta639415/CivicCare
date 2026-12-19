import test from "node:test";
import assert from "node:assert/strict";
import { classifyByRules } from "../src/services/classifier.js";
import { haversineMeters, findCandidateDuplicates } from "../src/services/duplicates.js";
import { computeSlaDueDate, inferWardZone } from "../src/config/constants.js";

test("classifier marks open manhole (EN & HI) as Critical Drainage", () => {
  const en = classifyByRules({ title: "Open manhole near station", description: "Very dangerous uncovered manhole" });
  assert.equal(en.category, "Drainage");
  assert.equal(en.priority, "Critical");

  const hi = classifyByRules({ title: "खुला मैनहोल", description: "सड़क पर मैनहोल का ढक्कन नहीं है" });
  assert.equal(hi.category, "Drainage");
  assert.equal(hi.priority, "Critical");
});

test("classifier marks live wire as Critical Electrical and routes to electrician", () => {
  const res = classifyByRules({ title: "Live wire hanging", description: "Sparking electric wire near school" });
  assert.equal(res.category, "Streetlight / Electrical");
  assert.equal(res.department, "Electrical");
  assert.equal(res.targetRole, "electrician");
  assert.equal(res.priority, "Critical");
});

test("classifier recognizes Hindi pothole & garbage reports", () => {
  const road = classifyByRules({ title: "सड़क पर गड्ढा", description: "मुख्य सड़क पर बड़ा गड्ढा है" });
  assert.equal(road.category, "Pothole / Roads");
  assert.equal(road.department, "Roads");

  const garbage = classifyByRules({ title: "कचरा साफ नहीं हुआ", description: "बदबू और गंदगी फैल रही है" });
  assert.equal(garbage.category, "Garbage / Sanitation");
  assert.equal(garbage.department, "Sanitation");
});

test("haversineMeters and duplicate detector find nearby same-category issues", () => {
  const d = haversineMeters(23.3701, 85.3256, 23.3703, 85.3257);
  assert.ok(d > 10 && d < 50, `Expected 10-50m, got ${d}`);

  const matches = findCandidateDuplicates({
    candidates: [
      {
        issueCode: "CC-1",
        title: "Large pothole near Albert Ekka Chowk",
        description: "Deep pothole causing bike skids",
        category: "Pothole / Roads",
        status: "Pending",
        location: { lat: 23.3701, lng: 85.3256 },
      },
      {
        issueCode: "CC-2",
        title: "Garbage overflowing",
        description: "Dustbin full near market",
        category: "Garbage / Sanitation",
        status: "Pending",
        location: { lat: 23.3701, lng: 85.3256 },
      },
    ],
    category: "Pothole / Roads",
    lat: 23.3703,
    lng: 85.3257,
    title: "Deep pothole at Albert Ekka Chowk",
    description: "Pothole causing bike accidents",
  });
  assert.equal(matches.length, 1);
  assert.equal(matches[0].issue.issueCode, "CC-1");
});

test("SLA due date for Critical is 24 hours", () => {
  const start = new Date("2025-01-01T00:00:00Z");
  const due = computeSlaDueDate("Critical", start);
  assert.equal((due - start) / 3600000, 24);
});

test("inferWardZone maps Ranchi localities", () => {
  const info = inferWardZone({ address: "Lalpur Chowk, Ranchi" });
  assert.equal(info.ward, "Ward 12");
});
