import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { pertemuan } from "@/lib/schema";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Daftar realisasi pertemuan. ?jalur=tilawati|paud, ?limit= */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jalur = toStr(searchParams.get("jalur")).trim();
    const limit = Math.min(200, Math.max(1, toInt(searchParams.get("limit"), 60)));
    const db = getDb();
    const rows = await db
      .select()
      .from(pertemuan)
      .orderBy(desc(pertemuan.tanggal), desc(pertemuan.id))
      .limit(limit);
    return ok({
      pertemuan: jalur ? rows.filter((p) => p.jalur === jalur) : rows,
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat pertemuan", 500);
  }
}

/** Simpan realisasi pertemuan harian. */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const tanggal = toStr(body.tanggal).trim();
    const nomorPertemuan = toInt(body.nomorPertemuan);
    if (!tanggal) return err("Tanggal wajib diisi");
    if (nomorPertemuan < 1 || nomorPertemuan > 60)
      return err("Nomor pertemuan harus 1–60");
    const persen = body.persenKelancaran === null || body.persenKelancaran === undefined
      ? null
      : Math.min(100, Math.max(0, toInt(body.persenKelancaran)));
    const db = getDb();
    const inserted = await db
      .insert(pertemuan)
      .values({
        tanggal,
        nomorPertemuan,
        jalur: toStr(body.jalur, "tilawati") === "paud" ? "paud" : "tilawati",
        peragaHalAktual: toStr(body.peragaHalAktual),
        bukuHalAktual: toStr(body.bukuHalAktual),
        persenKelancaran: persen,
        catatan: toStr(body.catatan),
        guruId: body.guruId ? toInt(body.guruId) : null,
      })
      .returning();
    return ok(inserted[0], 201);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menyimpan pertemuan", 500);
  }
}
