import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { rekaman } from "@/lib/schema";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Guru memberi catatan + keputusan lanjut/ulang pada satu rekaman. */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await readJson(req);
    const keputusan = toStr(body.keputusan);
    if (
      keputusan !== "" &&
      keputusan !== "lanjut" &&
      keputusan !== "ulang"
    )
      return err("Keputusan harus 'lanjut' atau 'ulang'");
    const db = getDb();
    const updated = await db
      .update(rekaman)
      .set({
        catatanGuru: toStr(body.catatanGuru),
        keputusan: keputusan === "" ? null : keputusan,
      })
      .where(eq(rekaman.id, toInt(params.id)))
      .returning();
    if (updated.length === 0) return err("Rekaman tidak ditemukan", 404);
    return ok(updated[0]);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal menyimpan catatan", 500);
  }
}
