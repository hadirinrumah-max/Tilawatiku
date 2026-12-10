import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { santri } from "@/lib/schema";
import { hashPin } from "@/lib/auth";
import { err, ok, readJson, toInt, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Login santri: pilih nama + PIN 4 digit. */
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const body = await readJson(req);
    const pin = toStr(body.pin).trim();
    if (!pin) return err("PIN wajib diisi");
    const db = getDb();
    const rows = await db
      .select()
      .from(santri)
      .where(eq(santri.id, toInt(params.id)))
      .limit(1);
    if (rows.length === 0) return err("Santri tidak ditemukan", 404);
    if (rows[0].pinHash !== hashPin(pin)) return err("PIN salah", 401);
    const { pinHash: _pinHash, ...rest } = rows[0];
    return ok(rest);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal login", 500);
  }
}
