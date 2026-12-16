import app from "./app.js";
import env from "./config/env.js";
import { sequelize } from "./models/index.js";

const server = app.listen(env.port, () => {
  console.log(`AgriSense AI API running on http://localhost:${env.port} (${env.nodeEnv})`);
  console.log(`Swagger API Docs available at http://localhost:${env.port}/api-docs`);
});

async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    try {
      await sequelize.close();
      console.log("Sequelize PostgreSQL connection closed.");
      process.exit(0);
    } catch (err) {
      console.error("Error closing Sequelize connection:", err);
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
