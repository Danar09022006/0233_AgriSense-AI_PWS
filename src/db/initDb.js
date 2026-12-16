import path from "node:path";
import { fileURLToPath } from "node:url";
import { sequelize } from "../models/index.js";

const __filename = fileURLToPath(import.meta.url);

export async function initDatabase({ force = false, alter = false } = {}) {
  await sequelize.authenticate();
  await sequelize.sync({ force, alter });
}

// Allow running directly via `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const alter = process.argv.includes("--alter");
  initDatabase({ alter })
    .then(() => {
      console.log("Sequelize models synchronized with PostgreSQL database successfully.");
      return sequelize.close();
    })
    .catch((err) => {
      console.error("Failed to initialize database schema via Sequelize:", err);
      process.exit(1);
    });
}
