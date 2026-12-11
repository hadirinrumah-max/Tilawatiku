import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { santri } from "@/lib/schema";
import { hashPin, pinValid } from "@/lib/auth";
import { err, normalisasiTanggal, ok, pesanDb, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

function publik(s: typeof santri.$inferSelect) {
  const { pinHash: _pinHash, ...rest } = s;
  return rest;
}

/** Daftar santri (tanpa PIN hash). Bisa difilter ?guruId= & ?kelompok=. */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const guruId = toInt(searchParams.get("guruId"), 0);
    const kelompok = toStr(searchParams.get("kelompok")).trim();
    const db = getDb();
    const rows = await db.select().from(santri).orderBy(asc(santri.nama));
    const filtered = rows.filter(
      (s) =>
        (guruId === 0 || s.guruId === guruId) &&
        (!kelompok || s.kelompok === kelompok),
    );
    return ok({ santri: filtered.map(publik) });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat santri", 500);
  }
}

/** Tambah santri baru (oleh guru). PIN awal 4 digit dari guru. */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const nama = toStr(body.nama).trim();
    const pin = toStr(body.pin).trim();
    if (!nama) return err("Nama santri wajib diisi");
    if (!pinValid(pin, 4, 4)) return err("PIN santri harus 4 digit angka");
    const tglLahir = normalisasiTanggal(body.tanggalLahir);
    if (tglLahir === null)
      return err(
        "Format tanggal lahir tidak dikenali. Pilih dari kalender atau ketik seperti 12/06/2022",
      );
    const jilid = toStr(body.jilidSaatIni, "1").trim() || "1";
    const db = getDb();
    const inserted = await db
      .insert(santri)
      .values({
        nama,
        jenisKelamin: toStr(body.jenisKelamin, "L") === "P" ? "P" : "L",
        tempatLahir: toStr(body.tempatLahir),
        tanggalLahir: tglLahir,
        alamat: toStr(body.alamat),
        kota: toStr(body.kota),
        noTelpWali: toStr(body.noTelpWali),
        jilidSaatIni: jilid,
        kelompok: toStr(body.kelompok),
        pinHash: hashPin(pin),
        guruId: body.guruId ? toInt(body.guruId) : null,
        bukuHalaman: toInt(body.bukuHalaman, 1) || 1,
        peragaHalaman: toInt(body.peragaHalaman, 1) || 1,
        hatamPeraga: toInt(body.hatamPeraga, 0),
        kelancaranTerakhir: body.kelancaranTerakhir
          ? toInt(body.kelancaranTerakhir)
          : null,
      })
      .returning();
    return ok(publik(inserted[0]), 201);
  } catch (e) {
    return err(pesanDb(e, "Gagal menambah santri"), 500);
  }
}
