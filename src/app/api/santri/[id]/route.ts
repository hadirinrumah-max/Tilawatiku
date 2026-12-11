import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { santri } from "@/lib/schema";
import { err, normalisasiTanggal, ok, pesanDb, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

function publik(s: typeof santri.$inferSelect) {
  const { pinHash: _pinHash, ...rest } = s;
  return rest;
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(santri)
      .where(eq(santri.id, toInt(params.id)))
      .limit(1);
    if (rows.length === 0) return err("Santri tidak ditemukan", 404);
    return ok(publik(rows[0]));
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat santri", 500);
  }
}

/** Ubah data santri (termasuk posisi buku/peraga, hatam, kelancaran). */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await readJson(req);
    const id = toInt(params.id);
    const nama = toStr(body.nama).trim();
    if (body.nama !== undefined && !nama) return err("Nama tidak boleh kosong");
    const db = getDb();
    const patch: Partial<typeof santri.$inferInsert> = {};
    if (body.nama !== undefined) patch.nama = nama;
    if (body.jenisKelamin !== undefined)
      patch.jenisKelamin = toStr(body.jenisKelamin) === "P" ? "P" : "L";
    if (body.tempatLahir !== undefined) patch.tempatLahir = toStr(body.tempatLahir);
    if (body.tanggalLahir !== undefined) {
      const tglLahir = normalisasiTanggal(body.tanggalLahir);
      if (tglLahir === null)
        return err(
          "Format tanggal lahir tidak dikenali. Pilih dari kalender atau ketik seperti 12/06/2022",
        );
      patch.tanggalLahir = tglLahir;
    }
    if (body.alamat !== undefined) patch.alamat = toStr(body.alamat);
    if (body.kota !== undefined) patch.kota = toStr(body.kota);
    if (body.noTelpWali !== undefined) patch.noTelpWali = toStr(body.noTelpWali);
    if (body.jilidSaatIni !== undefined) patch.jilidSaatIni = toStr(body.jilidSaatIni);
    if (body.kelompok !== undefined) patch.kelompok = toStr(body.kelompok);
    if (body.bukuHalaman !== undefined) patch.bukuHalaman = Math.max(1, toInt(body.bukuHalaman, 1));
    if (body.peragaHalaman !== undefined)
      patch.peragaHalaman = Math.max(1, toInt(body.peragaHalaman, 1));
    if (body.hatamPeraga !== undefined)
      patch.hatamPeraga = Math.max(0, toInt(body.hatamPeraga, 0));
    if (body.kelancaranTerakhir !== undefined)
      patch.kelancaranTerakhir =
        body.kelancaranTerakhir === null ? null : toInt(body.kelancaranTerakhir);
    const updated = await db
      .update(santri)
      .set(patch)
      .where(eq(santri.id, id))
      .returning();
    if (updated.length === 0) return err("Santri tidak ditemukan", 404);
    return ok(publik(updated[0]));
  } catch (e) {
    return err(pesanDb(e, "Gagal mengubah santri"), 500);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const db = getDb();
    const id = toInt(params.id);
    await db.delete(santri).where(eq(santri.id, id));
    return ok({ ok: true });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menghapus santri", 500);
  }
}
