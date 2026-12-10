import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { munaqosyah, santri } from "@/lib/schema";
import { hitungMunaqosyah } from "@/lib/tilawati";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Riwayat munaqosyah. ?santriId= */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const santriId = toInt(searchParams.get("santriId"));
    const db = getDb();
    const rows = await db
      .select()
      .from(munaqosyah)
      .orderBy(desc(munaqosyah.tanggal), desc(munaqosyah.id))
      .limit(200);
    return ok({
      munaqosyah: santriId ? rows.filter((m) => m.santriId === santriId) : rows,
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat munaqosyah", 500);
  }
}

/**
 * Simpan munaqosyah kenaikan jilid.
 * Total per bidang & keputusan dihitung OTOMATIS di server dari pengurangan
 * (−1/−2/−3 per kesalahan) dan standar minimal tiap jilid.
 * Alasan kesalahan WAJIB diisi. Bila keputusan "naik", santri otomatis
 * maju ke jilid berikutnya (jilid 5 naik → jilid 6).
 */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const santriId = toInt(body.santriId);
    const jilid = toInt(body.jilid);
    const tanggal = toStr(body.tanggal).trim();
    const alasanKesalahan = toStr(body.alasanKesalahan).trim();
    if (!santriId) return err("Santri wajib dipilih");
    if (jilid < 1 || jilid > 5)
      return err("Munaqosyah kenaikan jilid hanya untuk jilid 1–5 (jilid 6 ikut munaqosyah Al-Qur'an)");
    if (!tanggal) return err("Tanggal wajib diisi");
    if (!alasanKesalahan)
      return err("Alasan kesalahan wajib diisi (munaqisy harus menulis alasan kesalahan)");

    const pengurangan = {
      fashohahHuruf: Math.max(0, toInt(body.fashohahHuruf)),
      fashohahKalimat: Math.max(0, toInt(body.fashohahKalimat)),
      fashohahWaqof: Math.max(0, toInt(body.fashohahWaqof)),
      tajwidMakhorij: Math.max(0, toInt(body.tajwidMakhorij)),
      tajwidSifat: Math.max(0, toInt(body.tajwidSifat)),
      tajwidAhkamHuruf: Math.max(0, toInt(body.tajwidAhkamHuruf)),
      tajwidAhkamMad: Math.max(0, toInt(body.tajwidAhkamMad)),
      suaraLagu: Math.min(7, Math.max(0, toInt(body.suaraLagu))),
    };
    const hasil = hitungMunaqosyah(jilid, pengurangan);
    const db = getDb();
    const inserted = await db
      .insert(munaqosyah)
      .values({
        santriId,
        jilid,
        tanggal,
        munaqisy: toStr(body.munaqisy),
        ...pengurangan,
        totalFashohah: hasil.totalFashohah,
        totalTajwid: hasil.totalTajwid,
        totalSuaraLagu: hasil.totalSuaraLagu,
        keputusan: hasil.keputusan,
        alasanKesalahan,
      })
      .returning();

    if (hasil.keputusan === "naik") {
      await db
        .update(santri)
        .set({ jilidSaatIni: String(jilid + 1), bukuHalaman: 1 })
        .where(eq(santri.id, santriId));
    }
    return ok(inserted[0], 201);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menyimpan munaqosyah", 500);
  }
}
