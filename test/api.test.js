import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import jwt from "jsonwebtoken";

import env from "../src/config/env.js";
import app from "../src/app.js";
import vercelApp from "../api/index.js";
import {
  sequelize,
  User,
  Plant,
  AiDiagnosis,
  CareSchedule,
  DiseaseCatalog,
} from "../src/models/index.js";
import { LOCAL_UPLOAD_DIR } from "../src/services/storageService.js";
import { isValidUuid, isValidEmail, parseBase64Image } from "../src/utils/validators.js";

let server;
let baseUrl;

const USER_ID = "550e8400-e29b-41d4-a716-446655440000";
const OTHER_USER_ID = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
const ADMIN_ID = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
const PLANT_ID = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";

function makeToken(role = "user", id = USER_ID) {
  return jwt.sign({ sub: id, email: `${role}@agrisense.ai`, role }, env.jwt.accessSecret, {
    expiresIn: "5m",
  });
}

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await sequelize.close();
});

test("Environment defaults to dbAgrisense and Vercel entrypoint exports Express app", () => {
  if (!process.env.DB_NAME && !process.env.DATABASE_URL) {
    assert.equal(env.db.name, "dbAgrisense");
    assert.match(env.databaseUrl, /\/dbAgrisense$/);
  }
  assert.equal(vercelApp, app);
});

test("Sequelize ORM models and 5-entity relationships are properly registered", () => {
  assert.equal(User.getTableName(), "users");
  assert.equal(Plant.getTableName(), "plants");
  assert.equal(AiDiagnosis.getTableName(), "ai_diagnoses");
  assert.equal(CareSchedule.getTableName(), "care_schedules");
  assert.equal(DiseaseCatalog.getTableName(), "disease_catalog");

  assert.ok(User.associations.plants);
  assert.ok(User.associations.updatedCatalogEntries);
  assert.ok(Plant.associations.owner);
  assert.ok(Plant.associations.diagnoses);
  assert.ok(Plant.associations.schedules);
  assert.ok(AiDiagnosis.associations.plant);
  assert.ok(CareSchedule.associations.plant);
  assert.ok(DiseaseCatalog.associations.editor);
});

test("validators: UUID, email, and base64 image parsing", () => {
  assert.equal(isValidUuid(USER_ID), true);
  assert.equal(isValidUuid("not-a-uuid"), false);

  assert.equal(isValidEmail("danar.petani@gmail.com"), true);
  assert.equal(isValidEmail("invalid-email"), false);

  const raw = parseBase64Image("AQIDBA==");
  assert.deepEqual(raw, { mimeType: "image/jpeg", data: "AQIDBA==" });

  const dataUri = parseBase64Image("data:image/png;base64,AQIDBA==");
  assert.deepEqual(dataUri, { mimeType: "image/png", data: "AQIDBA==" });
});

test("GET / returns service metadata including Sequelize & Swagger links", async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.orm, "Sequelize");
  assert.equal(body.docs, "/api-docs");
  assert.equal(body.health, "/api/health");
});

test("Swagger OpenAPI spec (/api-docs.json) & Swagger UI (/api-docs/) are accessible", async () => {
  const specRes = await fetch(`${baseUrl}/api-docs.json`);
  assert.equal(specRes.status, 200);
  const spec = await specRes.json();
  assert.equal(spec.openapi, "3.0.3");
  assert.ok(spec.components.securitySchemes.BearerAuth);

  // Ensure all 5 CRUDS modules are documented
  for (const requiredPath of [
    "/api/users",
    "/api/users/{id}",
    "/api/plants",
    "/api/plants/{id}",
    "/api/diagnoses",
    "/api/diagnoses/{id}",
    "/api/schedules",
    "/api/schedules/{id}",
    "/api/catalog",
    "/api/catalog/{id}",
  ]) {
    assert.ok(spec.paths[requiredPath], `Missing Swagger path ${requiredPath}`);
  }

  const uiRes = await fetch(`${baseUrl}/api-docs`);
  assert.equal(uiRes.status, 200);
  const html = await uiRes.text();
  assert.match(html, /id="swagger-ui"/i);
  assert.match(html, /Swagger UI/i);

  const initJsRes = await fetch(`${baseUrl}/api-docs/swagger-ui-init.js`);
  assert.equal(initJsRes.status, 200);
  const initJs = await initJsRes.text();
  assert.match(initJs, /AgriSense AI RESTful Web Service API/);
});

test("Protected routes across all 5 CRUDS features return 401 without token", async () => {
  for (const endpoint of [
    "/api/users",
    "/api/plants",
    "/api/diagnoses",
    "/api/schedules",
    "/api/catalog",
  ]) {
    const res = await fetch(`${baseUrl}${endpoint}`);
    assert.equal(res.status, 401, `Expected 401 on ${endpoint}`);
  }
});

test("RBAC: user role receives 403 on admin-only endpoints and unauthorized profile changes", async () => {
  const userToken = makeToken("user", USER_ID);
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${userToken}`,
  };

  // Admin-only Users list & create
  const usersListRes = await fetch(`${baseUrl}/api/users`, { headers });
  assert.equal(usersListRes.status, 403);

  const usersCreateRes = await fetch(`${baseUrl}/api/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name: "X", email: "x@test.com", password: "Password123" }),
  });
  assert.equal(usersCreateRes.status, 403);

  // User viewing another user's profile
  const otherProfileRes = await fetch(`${baseUrl}/api/users/${OTHER_USER_ID}`, { headers });
  assert.equal(otherProfileRes.status, 403);

  // User attempting privilege escalation on own profile
  const escalateRes = await fetch(`${baseUrl}/api/users/${USER_ID}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ role: "admin" }),
  });
  assert.equal(escalateRes.status, 403);

  // Admin-only Catalog mutation
  const catalogRes = await fetch(`${baseUrl}/api/catalog`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      disease_name: "Test",
      host_plant: "Cabai",
      symptoms: "Bercak",
      treatment_guide: "Fungisida",
    }),
  });
  assert.equal(catalogRes.status, 403);

  // Admin-only Diagnosis verification
  const verifyRes = await fetch(
    `${baseUrl}/api/diagnoses/f47ac10b-58cc-4372-a567-0e02b2c3d479/verify`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ is_verified_by_expert: true }),
    },
  );
  assert.equal(verifyRes.status, 403);
});

test("Input & UUID validation works across Auth and all 5 CRUDS modules", async () => {
  const adminToken = makeToken("admin", ADMIN_ID);
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${adminToken}`,
  };

  // Auth register validation
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Test", email: "bad-email", password: "123" }),
  });
  assert.equal(regRes.status, 400);

  // Invalid UUID on GET /:id across all 5 features
  for (const endpoint of [
    "/api/users/invalid-uuid",
    "/api/plants/invalid-uuid",
    "/api/diagnoses/invalid-uuid",
    "/api/schedules/invalid-uuid",
    "/api/catalog/invalid-uuid",
  ]) {
    const res = await fetch(`${baseUrl}${endpoint}`, { headers });
    assert.equal(res.status, 400, `Expected 400 on ${endpoint}`);
  }
});

test("CRUDS Search & Sequelize controller integration works with mocked models", async (t) => {
  const adminToken = makeToken("admin", ADMIN_ID);
  const headers = { Authorization: `Bearer ${adminToken}` };

  t.mock.method(User, "findAll", async () => [
    {
      id: USER_ID,
      name: "Danar Rohman Rozaqi",
      email: "danar.petani@gmail.com",
      role: "user",
    },
  ]);

  const usersSearchRes = await fetch(`${baseUrl}/api/users?search=danar&role=user`, { headers });
  assert.equal(usersSearchRes.status, 200);
  const usersBody = await usersSearchRes.json();
  assert.equal(usersBody.success, true);
  assert.equal(usersBody.data.length, 1);
  assert.equal(usersBody.data[0].name, "Danar Rohman Rozaqi");
});

test("Multer file upload validates MIME type and stores valid image accessible via /uploads", async (t) => {
  const userToken = makeToken("user", USER_ID);

  // 1. Reject non-image file
  const badForm = new FormData();
  badForm.append("plant_name", "Cabai Uji");
  badForm.append("species", "Capsicum");
  badForm.append("location", "Kebun");
  badForm.append("image", new Blob(["hello text"], { type: "text/plain" }), "notes.txt");

  const badRes = await fetch(`${baseUrl}/api/plants`, {
    method: "POST",
    headers: { Authorization: `Bearer ${userToken}` },
    body: badForm,
  });
  assert.equal(badRes.status, 400);

  // 2. Accept valid PNG image upload & serve static file
  let savedRecord = null;
  t.mock.method(Plant, "create", async (payload) => {
    savedRecord = { id: PLANT_ID, ...payload, created_at: new Date().toISOString() };
    return savedRecord;
  });

  // Minimal 1x1 PNG header bytes
  const pngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
  const goodForm = new FormData();
  goodForm.append("plant_name", "Cabai Rawit Upload");
  goodForm.append("species", "Capsicum frutescens");
  goodForm.append("location", "Pot Teras");
  goodForm.append("image", new Blob([pngBytes], { type: "image/png" }), "leaf.png");

  const goodRes = await fetch(`${baseUrl}/api/plants`, {
    method: "POST",
    headers: { Authorization: `Bearer ${userToken}` },
    body: goodForm,
  });
  assert.equal(goodRes.status, 201);
  const goodBody = await goodRes.json();
  assert.equal(goodBody.success, true);
  assert.match(goodBody.data.local_image_path, /\/uploads\/plant_.*\.png$/);

  // Verify the uploaded image is accessible via HTTP GET /uploads/<filename>
  const uploadedUrl = new URL(goodBody.data.local_image_path);
  const staticRes = await fetch(`${baseUrl}${uploadedUrl.pathname}`);
  assert.equal(staticRes.status, 200);

  // Clean up test upload file
  const filename = path.basename(uploadedUrl.pathname);
  await fs.unlink(path.join(LOCAL_UPLOAD_DIR, filename)).catch(() => {});
});

test("Unknown route returns 404 JSON", async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.success, false);
});
