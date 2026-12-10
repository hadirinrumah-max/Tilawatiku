import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { absensi, pertemuan } from "@/lib/schema";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Hapus satu realisasi pertemuan (absensinya ikut terhapus). */
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const db = getDb();
    const id = toInt(params.id);
    await db.delete(absensi).where(eq(absensi.pertemuanId, id));
    await db.delete(pertemuan).where(eq(pertemuan.id, id));
    return ok({ ok: true });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menghapus pertemuan", 500);
  }
}
