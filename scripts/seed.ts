/**
 * Seed data kurikulum TilawatiKu (BUKAN data contoh santri/guru).
 *
 * Jalankan:  npm run db:seed
 * Hapus data kurikulum:  npm run db:seed -- --clear
 *
 * Perilaku:
 * - Bila tabel rencana_pertemuan masih kosong: isi rencana 60 pertemuan
 *   Tilawati 1–5 + 40 pertemuan PAUD + pokok bahasan jilid 1–5 + rumus Rost.
 * - Bila sudah ada: tidak melakukan apa-apa (idempotent).
 * - Flag --clear: menghapus SEMUA data kurikulum saja (rencana + kurikulum).
 *   Data guru/santri/pertemuan/munaqosyah/rekaman TIDAK dihapus.
 * - Aplikasi mulai KOSONG: tidak ada santri atau guru contoh.
 *   Guru membuat akun dan santri sendiri dari aplikasi.
 */
import "dotenv/config";
import { getDb } from "../src/lib/db";
import { kurikulum, rencanaPertemuan } from "../src/lib/schema";
import {
  SEED_KURIKULUM,
  SEED_RENCANA_PAUD,
  SEED_RENCANA_TILAWATI,
} from "../src/lib/seed-data";

async function clearAll() {
  const db = getDb();
  await db.delete(rencanaPertemuan);
  await db.delete(kurikulum);
  console.log("Data kurikulum dihapus (rencana + kurikulum).");
}

async function seed() {
  const db = getDb();
  const existing = await db
    .select({ id: rencanaPertemuan.id })
    .from(rencanaPertemuan)
    .limit(1);
  if (existing.length > 0) {
    console.log(
      "Rencana pertemuan sudah ada — seed dilewati. Pakai --clear untuk mengulang dari nol.",
    );
    return;
  }

  for (const r of SEED_RENCANA_TILAWATI) {
    await db.insert(rencanaPertemuan).values(r);
  }
  for (const r of SEED_RENCANA_PAUD) {
    await db.insert(rencanaPertemuan).values(r);
  }
  for (const k of SEED_KURIKULUM) {
    await db.insert(kurikulum).values(k);
  }
  console.log(
    `Seed selesai: ${SEED_RENCANA_TILAWATI.length} rencana Tilawati + ` +
      `${SEED_RENCANA_PAUD.length} rencana PAUD + ${SEED_KURIKULUM.length} baris kurikulum.`,
  );
  console.log("Aplikasi mulai kosong — buat akun guru lalu daftarkan santri dari aplikasi.");
}

async function main() {
  if (process.argv.includes("--clear")) {
    await clearAll();
  } else {
    await seed();
  }
  process.exit(0);
}

main().catch((e) => {
  console.error("Seed gagal:", e instanceof Error ? e.message : e);
  process.exit(1);
});
