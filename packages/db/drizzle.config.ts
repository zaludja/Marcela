import { defineConfig } from "drizzle-kit";

// .env mám v apps/web, protože ho odtamtud čte i Next. Cesta je od složky packages/db.
process.loadEnvFile("../../apps/web/.env");

// drizzle-kit neumí vypnout prepared statements, proto potřebuje session pooler, ne transaction pooler aplikace.
const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error("V apps/web/.env chybí MIGRATION_DATABASE_URL");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
  // Sloupce v databázi jsou snake_case (created_at), v TypeScriptu chci camelCase (createdAt).
  introspect: { casing: "camel" },
});
