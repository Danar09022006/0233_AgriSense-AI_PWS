import { Sequelize } from "sequelize";
import pg from "pg";
import env from "./env.js";

const sequelize = new Sequelize(env.databaseUrl, {
  dialect: "postgres",
  dialectModule: pg,
  logging: env.nodeEnv === "development" ? false : false,
  dialectOptions: env.dbSsl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {},
  pool: {
    max: env.isVercel ? 2 : 10,
    min: 0,
    acquire: 15000,
    idle: 10000,
  },
});

export default sequelize;
