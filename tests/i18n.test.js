import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import en from "../src/i18n/en.js";
import hi from "../src/i18n/hi.js";
import { INFO } from "../src/i18n/info.js";
import { CATEGORIES, CATEGORY_TO_DEPARTMENT, DEPARTMENTS, PRIORITIES, STATUSES } from "../server/src/config/constants.js";
import { CATEGORY_META } from "../src/utils/categories.js";

const flatten = (value, path = "") =>
  typeof value === "string" ? [[path, value]] : Object.entries(value).flatMap(([key, next]) => flatten(next, path ? `${path}.${key}` : key));

const english = new Map(flatten(en));
const hindi = new Map(flatten(hi));
const placeholders = (text) => (text.match(/{{\w+}}/g) || []).sort().join();

test("English and Hindi have the same texts with the same placeholders", () => {
  assert.deepEqual([...hindi.keys()].sort(), [...english.keys()].sort());
  for (const [key, text] of english) assert.equal(placeholders(hindi.get(key)), placeholders(text), key);
});

test("the longer pages have the same sections in both languages", () => {
  const shape = (pages) =>
    Object.entries(pages).map(([page, { sections }]) => [page, sections.map(({ body, list }) => [body?.length, list?.length])]);
  assert.deepEqual(shape(INFO.hi), shape(INFO.en));
});

test("every text the code asks for exists", () => {
  const files = readdirSync(new URL("../src/", import.meta.url), { recursive: true }).filter((name) => name.endsWith(".jsx"));
  const missing = [];
  for (const file of files) {
    const code = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
    for (const [, key] of code.matchAll(/\bt\("([\w.\s]+)"/g)) {
      if (!english.has(key) && !english.has(`${key}_other`)) missing.push(`${file}: ${key}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("everything the server can send has a name in the app", () => {
  for (const status of STATUSES) assert.ok(en.status[status], status);
  for (const priority of PRIORITIES) assert.ok(en.priority[priority], priority);
  for (const department of DEPARTMENTS) assert.ok(en.department[department], department);
  for (const category of CATEGORIES) {
    assert.ok(en.category[CATEGORY_META[category].slug], category);
    assert.equal(CATEGORY_META[category].department, CATEGORY_TO_DEPARTMENT[category]);
    assert.ok(existsSync(new URL(`../public/samples/${CATEGORY_META[category].slug}.svg`, import.meta.url)), category);
  }
});
