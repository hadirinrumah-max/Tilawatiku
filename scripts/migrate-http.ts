/**
 * Migrasi + seed lewat HTTP (Neon serverless driver), bukan koneksi TCP 5432.
 *
 * Dipakai bila jaringan tempat perintah dijalankan memblokir TLS port 5432
 * (mis. VM ini: TCP 5432 tersambung tapi handshake TLS tidak selesai,
 * sementara HTTPS 443 ke host Neon yang sama jalan normal).
 * Di Render, `npm run db:migrate` biasa tetap dipakai — preDeployCommand
 * di render.yaml sudah menjalankannya di jaringan Render.
 *
 * Jalankan:  npm run db:migrate:http
 *
 * Perilaku sama seperti db:migrate + db:seed:
 * - Menjalankan semua file drizzle/*.sql (dibagi per statement-breakpoint).
 * - Bila tabel rencana_pertemuan masih kosong: isi rencana 60 pertemuan
 *   Tilawati + 40 pertemuan PAUD + pokok bahasan + rumus Rost.
 * - Bila sudah ada: seed dilewati (idempotent).
 * - TIDAK mengisi data guru/santri — aplikasi mulai kosong.
 */
import "dotenv/config";
import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import { neon } from "@neondatabase/serverless";
import {
  SEED_KURIKULUM,
  SEED_RENCANA_PAUD,
  SEED_RENCANA_TILAWATI,
} from "../src/lib/seed-data";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL belum diset di .env");
  process.exit(1);
}
const sql = neon(url);

async function migrate() {
  const dir = join(process.cwd(), "drizzle");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const content = readFileSync(join(dir, file), "utf8");
    const statements = content
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const stmt of statements) {
      // Gaya pemanggilan fungsi — BUKAN sql.query(): paket
      // @neondatabase/serverless dipin di 0.10.4 (lihat src/lib/db.ts),
      // dan .query() baru ada di 1.x.
      await sql(stmt);
    }
    console.log(`Migrasi ${file}: ${statements.length} statement OK`);
  }
}

async function seed() {
  const existing = await sql`SELECT id FROM rencana_pertemuan LIMIT 1`;
  if (existing.length > 0) {
    console.log(
      "Rencana pertemuan sudah ada — seed dilewati. Hapus isi tabel dulu untuk mengulang.",
    );
    return;
  }
  for (const r of SEED_RENCANA_TILAWATI) {
    await sql`INSERT INTO rencana_pertemuan (jalur, nomor, peraga_hal, buku_hal, persen_target, penanda, huruf_paud)
      VALUES (${r.jalur}, ${r.nomor}, ${r.peragaHal}, ${r.bukuHal}, ${r.persenTarget}, ${r.penanda}, ${r.hurufPaud})`;
  }
  for (const r of SEED_RENCANA_PAUD) {
    await sql`INSERT INTO rencana_pertemuan (jalur, nomor, peraga_hal, buku_hal, persen_target, penanda, huruf_paud)
      VALUES (${r.jalur}, ${r.nomor}, ${r.peragaHal}, ${r.bukuHal}, ${r.persenTarget}, ${r.penanda}, ${r.hurufPaud})`;
  }
  for (const k of SEED_KURIKULUM) {
    await sql`INSERT INTO kurikulum (jilid, kategori, topik, halaman, urutan, keterangan)
      VALUES (${k.jilid}, ${k.kategori}, ${k.topik}, ${k.halaman}, ${k.urutan}, ${k.keterangan})`;
  }
  console.log(
    `Seed selesai: ${SEED_RENCANA_TILAWATI.length} rencana Tilawati + ` +
      `${SEED_RENCANA_PAUD.length} rencana PAUD + ${SEED_KURIKULUM.length} baris kurikulum.`,
  );
}

async function main() {
  await migrate();
  await seed();
  const rencana = await sql`SELECT COUNT(*)::int AS n FROM rencana_pertemuan`;
  const kurikulum = await sql`SELECT COUNT(*)::int AS n FROM kurikulum`;
  console.log(
    `Verifikasi: rencana_pertemuan=${rencana[0].n}, kurikulum=${kurikulum[0].n}`,
  );
}

main().catch((e) => {
  console.error("Migrasi HTTP gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
