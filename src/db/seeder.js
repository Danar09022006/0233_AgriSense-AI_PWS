import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import {
  sequelize,
  User,
  Plant,
  AiDiagnosis,
  CareSchedule,
  DiseaseCatalog,
} from "../models/index.js";
import { initDatabase } from "./initDb.js";

// Fixed deterministic UUIDs so seeder is idempotent and easy to reference in testing
const IDS = {
  adminUser: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  petaniDanar: "550e8400-e29b-41d4-a716-446655440000",
  petaniSiti: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",

  plantCabai: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  plantTomat: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  plantMonstera: "c3d4e5f6-a7b8-9012-cdef-123456789012",
  plantPadi: "d4e5f6a7-b8c9-0123-defa-234567890123",

  diagCercospora: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  diagLateBlight: "11111111-2222-4333-8444-555555555555",
  diagKlorosis: "22222222-3333-4444-8555-666666666666",

  schedPemupukan: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  schedPenyiraman: "33333333-4444-4555-8666-777777777777",
  schedPengobatan: "44444444-5555-4666-8777-888888888888",
  schedTomatSiram: "55555555-6666-4777-8888-999999999999",

  catAntraknosa: "3f2504e0-4f89-11d3-9a0c-0305e82c3301",
  catCercospora: "66666666-7777-4888-8999-aaaaaaaaaaaa",
  catLateBlight: "77777777-8888-4999-8aaa-bbbbbbbbbbbb",
  catPowderyMildew: "88888888-9999-4aaa-8bbb-cccccccccccc",
  catFusarium: "99999999-aaaa-4bbb-8ccc-dddddddddddd",
  catKutuKebul: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
};
