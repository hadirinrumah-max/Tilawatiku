import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let pool: Pool | null = null;
let dbInstance: NodePgDatabase<typeof schema> | null = null;

/**
 * Koneksi database dibuat malas (lazy) supaya `next build` tetap jalan
 * tanpa DATABASE_URL. Baru melempar error saat benar-benar dipakai.
 * DATABASE_URL standar Postgres — cocok untuk Neon, Render, maupun lokal.
 * Untuk Neon, tambahkan `?sslmode=require` di ujung URL.
 */
export function getDb(): NodePgDatabase<typeof schema> {
  if (dbInstance) return dbInstance;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diset. Salin .env.example menjadi .env lalu isi URL Postgres Anda.",
    );
  }
  pool = new Pool({ connectionString: url });
  dbInstance = drizzle(pool, { schema });
  return dbInstance;
}
