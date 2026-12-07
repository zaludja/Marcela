import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as relations from "./relations";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Chybí proměnná prostředí DATABASE_URL");

// Transaction pooler Supabase nezvládá předem připravené dotazy, proto prepare: false.
export const db = drizzle({ client: postgres(url, { prepare: false }), schema: { ...schema, ...relations } });

export * from "./schema";
