import "dotenv/config";

const dbHost = process.env.DB_HOST || "localhost";
const dbPort = Number(process.env.DB_PORT) || 5432;
const dbName = process.env.DB_NAME || "dbAgrisense";
const dbUser = process.env.DB_USER || "postgres";
const dbPassword = process.env.DB_PASSWORD ?? "postgres";

const fallbackDatabaseUrl = `postgresql://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPassword)}@${dbHost}:${dbPort}/${dbName}`;
const databaseUrl = process.env.DATABASE_URL || fallbackDatabaseUrl;

const autoRequireSsl =
  /supabase\.(co|com)/i.test(databaseUrl) || /sslmode=require/i.test(databaseUrl);
const dbSsl = process.env.DB_SSL === "true" || (process.env.DB_SSL !== "false" && autoRequireSsl);

const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  isVercel: Boolean(process.env.VERCEL),
  databaseUrl,
  dbSsl,
  db: {
    host: dbHost,
    port: dbPort,
    name: dbName,
    user: dbUser,
    password: dbPassword,
    ssl: dbSsl,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_in_production",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_in_production",
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || "gemini-4-hydrogen",
  },
  storage: {
    supabaseUrl: process.env.SUPABASE_URL || "",
    supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "",
    supabaseBucket: process.env.SUPABASE_STORAGE_BUCKET || "agrisense-uploads",
  },
};

export default env;
