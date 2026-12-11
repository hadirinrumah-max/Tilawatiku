import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

let dbInstance: NeonHttpDatabase<typeof schema> | null = null;

/**
 * Koneksi database dibuat malas (lazy) supaya `next build` tetap jalan
 * tanpa DATABASE_URL. Baru melempar error saat benar-benar dipakai.
 *
 * Driver HTTP Neon (@neondatabase/serverless) — bukan TCP `pg`.
 * Alasan: query berjalan lewat HTTPS (port 443), bukan TCP port 5432.
 * Port 443 hampir tidak pernah diblokir oleh hosting (termasuk Koyeb) atau
 * jaringan apa pun, sementara koneksi TCP+TLS ke port 5432 terbukti
 * bermasalah dari beberapa jaringan (handshake TLS tidak selesai).
 * DATABASE_URL yang sama dipakai; `?sslmode=require` di ujung URL boleh
 * tetap ada (diabaikan driver HTTP).
 *
 * PENTING: paket @neondatabase/serverless DIPIN di 0.10.4 — JANGAN naik
 * ke 1.x. drizzle-orm 0.36 memanggil client dengan gaya
 * client(sql, params, options); gaya itu dihapus di serverless 1.x
 * (1.x hanya menerima tagged template atau .query()), sehingga semua
 * query runtime gagal. 0.10.4 mendukung ketiga gaya pemanggilan itu.
 *
 * Semua route API memakai getDb() yang sama, jadi tidak ada perubahan
 * di luar file ini. Transaksi tidak dipakai di mana pun di aplikasi ini
 * (hanya CRUD biasa + .returning()), dan itu didukung driver HTTP.
 */
export function getDb(): NeonHttpDatabase<typeof schema> {
  if (dbInstance) return dbInstance;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diset. Salin .env.example menjadi .env lalu isi URL Postgres Anda.",
    );
  }
  const sql = neon(url);
  dbInstance = drizzle(sql, { schema });
  return dbInstance;
}
