import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { santri } from "@/lib/schema";
import { hashPin, pinValid } from "@/lib/auth";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Guru mereset PIN santri (PIN baru 4 digit). */
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await readJson(req);
    const pinBaru = toStr(body.pinBaru).trim();
    if (!pinValid(pinBaru, 4, 4)) return err("PIN baru harus 4 digit angka");
    const db = getDb();
    const updated = await db
      .update(santri)
      .set({ pinHash: hashPin(pinBaru) })
      .where(eq(santri.id, toInt(params.id)))
      .returning();
    if (updated.length === 0) return err("Santri tidak ditemukan", 404);
    return ok({ ok: true });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal mereset PIN", 500);
  }
}
