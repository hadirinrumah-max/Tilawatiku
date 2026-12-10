import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { guru } from "@/lib/schema";
import { hashPin } from "@/lib/auth";
import { err, ok, readJson, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Login guru: nomor HP + PIN. */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const noHp = toStr(body.noHp).trim();
    const pin = toStr(body.pin).trim();
    if (!noHp || !pin) return err("Nomor HP dan PIN wajib diisi");
    const db = getDb();
    const rows = await db
      .select()
      .from(guru)
      .where(eq(guru.noHp, noHp))
      .limit(1);
    if (rows.length === 0) return err("Nomor HP tidak terdaftar", 401);
    if (rows[0].pinHash !== hashPin(pin)) return err("PIN salah", 401);
    const g = rows[0];
    return ok({ id: g.id, nama: g.nama, noHp: g.noHp });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal login", 500);
  }
}
