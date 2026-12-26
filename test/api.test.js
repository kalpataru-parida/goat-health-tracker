import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import app from "../src/app.js";
import { goatSchemas } from "../src/validation/goats.validation.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("login rejects invalid input with a structured validation error", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ mobileNumber: "invalid", password: "" }),
  });
  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error.message, "string");
});

test("goat endpoints require authentication", async () => {
  const response = await fetch(`${baseUrl}/api/goats`);
  assert.equal(response.status, 401);

  const syncResponse = await fetch(`${baseUrl}/api/goats/sync/vaccinations`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ records: [] }),
  });
  assert.equal(syncResponse.status, 401);

  const villageSummaryResponse = await fetch(`${baseUrl}/api/users/villages/summary`);
  assert.equal(villageSummaryResponse.status, 401);
});

test("Swagger JSON documents auth and goat routes", async () => {
  const response = await fetch(`${baseUrl}/api-docs.json`);
  const spec = await response.json();
  assert.equal(response.status, 200);
  assert.ok(spec.paths["/api/auth/login"]);
  assert.ok(spec.paths["/api/goats"]);
  assert.ok(spec.paths["/api/goats/sync/vaccinations"].post);
  assert.ok(spec.paths["/api/users/villages/summary"].get);
  assert.ok(spec.paths["/api/goats"].get.parameters.every(({ name }) => name !== "due"));
  const adminParameters = spec.paths["/api/auth/create-admin"].post.parameters;
  assert.ok(adminParameters.some(({ name }) => name === "x-admin-secret"));
  assert.ok(adminParameters.every(({ name }) => name !== "x-bootstrap-secret"));
});

test("offline vaccination batches allow per-record validation and cap batches at 100", () => {
  const record = {
    clientRecordId: "11111111-1111-4111-8111-111111111111",
    goatId: "22222222-2222-4222-8222-222222222222",
    scheduledDoseId: "33333333-3333-4333-8333-333333333333",
    vaccineName: "Vaccine",
    givenAt: "2026-12-26T10:00:00.000Z",
  };
  const batchSchema = goatSchemas.vaccinationSync.body;

  assert.equal(batchSchema.validate({ records: [record, {}] }).error, undefined);
  assert.equal(goatSchemas.vaccinationSyncRecord.validate(record).error, undefined);
  assert.ok(goatSchemas.vaccinationSyncRecord.validate({}).error);
  assert.ok(batchSchema.validate({ records: Array(101).fill(record) }).error);
  assert.ok(goatSchemas.vaccination.body.validate({
    vaccineName: "Vaccine",
    givenAt: record.givenAt,
  }).error);
});
