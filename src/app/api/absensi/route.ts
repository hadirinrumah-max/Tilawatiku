import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { absensi } from "@/lib/schema";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Absensi satu pertemuan: ?pertemuanId= */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const pertemuanId = toInt(searchParams.get("pertemuanId"));
    if (!pertemuanId) return err("pertemuanId wajib diisi");
    const db = getDb();
    const rows = await db
      .select()
      .from(absensi)
      .where(eq(absensi.pertemuanId, pertemuanId))
      .orderBy(asc(absensi.santriId));
    return ok({ absensi: rows });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat absensi", 500);
  }
}

/**
 * Simpan absensi sekaligus (satu layar):
 * { pertemuanId, items: [{ santriId, status: "hadir"|"tidak"|"izin", keterangan }] }
 * Absensi lama untuk pertemuan ini diganti seluruhnya.
 */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const pertemuanId = toInt(body.pertemuanId);
    if (!pertemuanId) return err("pertemuanId wajib diisi");
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) return err("Tidak ada santri yang diabsen");
    const db = getDb();
    await db.delete(absensi).where(eq(absensi.pertemuanId, pertemuanId));
    const values = items.map((it: Record<string, unknown>) => {
      const status = toStr(it.status);
      return {
        pertemuanId,
        santriId: toInt(it.santriId),
        status: status === "tidak" || status === "izin" ? status : "hadir",
        keterangan: toStr(it.keterangan),
      };
    });
    await db.insert(absensi).values(values);
    return ok({ ok: true, jumlah: values.length });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menyimpan absensi", 500);
  }
}
