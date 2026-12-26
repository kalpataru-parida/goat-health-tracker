import assert from "node:assert/strict";
import { test } from "node:test";
import { seedData } from "../prisma/seedData.js";

test("seed data defines 3 villages, 50 farmers, and 50 goats with unique identities", () => {
  assert.equal(seedData.villages.length, 3);
  assert.equal(seedData.farmers.length, 50);
  assert.equal(seedData.goats.length, 50);
  assert.equal(new Set(seedData.farmers.map(({ mobileNumber }) => mobileNumber)).size, 50);
  assert.equal(new Set(seedData.farmers.map(({ email }) => email)).size, 50);
  assert.equal(new Set(seedData.goats.map(({ tagNumber }) => tagNumber)).size, 50);
  assert.ok(seedData.farmers.every((farmer) => !("password" in farmer)));
  assert.ok(seedData.goats.every((goat) => (
    seedData.farmers.some(({ mobileNumber }) => mobileNumber === goat.ownerMobileNumber)
  )));
});

test("seed farmers are distributed across all three villages", () => {
  const counts = seedData.villages.map((villageName) => (
    seedData.farmers.filter((farmer) => farmer.villageName === villageName).length
  ));
  assert.deepEqual(counts, [17, 17, 16]);
});
