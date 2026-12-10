import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { penilaianHarian, santri } from "@/lib/schema";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Riwayat penilaian harian. ?santriId= */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const santriId = toInt(searchParams.get("santriId"));
    const db = getDb();
    const rows = await db
      .select()
      .from(penilaianHarian)
      .orderBy(desc(penilaianHarian.tanggal), desc(penilaianHarian.id))
      .limit(200);
    return ok({
      penilaian: santriId ? rows.filter((p) => p.santriId === santriId) : rows,
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat penilaian", 500);
  }
}

/**
 * Tandai lanjut/ulang halaman untuk satu santri.
 * Keputusan "lanjut" juga memajukan posisi buku santri ke halaman berikut.
 */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const santriId = toInt(body.santriId);
    const tanggal = toStr(body.tanggal).trim();
    const halaman = toInt(body.halaman);
    const keputusan = toStr(body.keputusan);
    if (!santriId) return err("santriId wajib diisi");
    if (!tanggal) return err("Tanggal wajib diisi");
    if (halaman < 1) return err("Halaman tidak valid");
    if (keputusan !== "lanjut" && keputusan !== "ulang")
      return err("Keputusan harus 'lanjut' atau 'ulang'");
    const db = getDb();
    const inserted = await db
      .insert(penilaianHarian)
      .values({
        santriId,
        tanggal,
        jilid: toStr(body.jilid, "1"),
        halaman,
        keputusan,
        catatan: toStr(body.catatan),
      })
      .returning();
    if (keputusan === "lanjut") {
      await db
        .update(santri)
        .set({ bukuHalaman: halaman + 1 })
        .where(eq(santri.id, santriId));
    } else {
      await db
        .update(santri)
        .set({ bukuHalaman: halaman })
        .where(eq(santri.id, santriId));
    }
    return ok(inserted[0], 201);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menyimpan penilaian", 500);
  }
}
