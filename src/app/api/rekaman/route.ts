import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { rekaman } from "@/lib/schema";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Daftar rekaman. ?santriId= (untuk santri: hanya miliknya). */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const santriId = toInt(searchParams.get("santriId"));
    const db = getDb();
    const rows = await db
      .select()
      .from(rekaman)
      .orderBy(desc(rekaman.createdAt), desc(rekaman.id))
      .limit(200);
    return ok({
      rekaman: santriId ? rows.filter((r) => r.santriId === santriId) : rows,
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat rekaman", 500);
  }
}

/**
 * Santri mengirim rekaman suara (audio base64, maks ~5 menit).
 * Rekaman disimpan apa adanya — BUKAN dinilai otomatis.
 */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const santriId = toInt(body.santriId);
    const audioBase64 = toStr(body.audioBase64).trim();
    if (!santriId) return err("Santri wajib diisi");
    if (!audioBase64) return err("Audio rekaman wajib diisi");
    // Batas ~8 MB base64 (≈ 6 MB audio) supaya kolom text tidak membengkak.
    if (audioBase64.length > 8_000_000)
      return err("Rekaman terlalu besar (maksimal sekitar 5 menit)");
    const durasi = toInt(body.durasiDetik);
    if (durasi > 320) return err("Rekaman maksimal sekitar 5 menit");
    const db = getDb();
    const inserted = await db
      .insert(rekaman)
      .values({
        santriId,
        jilid: toStr(body.jilid, "1"),
        halaman: Math.max(1, toInt(body.halaman, 1)),
        audioBase64,
        mimeType: toStr(body.mimeType, "audio/webm"),
        durasiDetik: durasi,
      })
      .returning();
    return ok(inserted[0], 201);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menyimpan rekaman", 500);
  }
}
