import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { guru } from "@/lib/schema";
import { hashPin, pinValid } from "@/lib/auth";
import { err, ok, readJson, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Daftar guru (tanpa PIN hash). */
export async function GET() {
  try {
    const db = getDb();
    const rows = await db.select().from(guru).orderBy(asc(guru.nama));
    return ok({
      guru: rows.map((g) => ({ id: g.id, nama: g.nama, noHp: g.noHp })),
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat guru", 500);
  }
}

/** Daftar akun guru baru: nama + nomor HP + PIN 4–6 digit. */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const nama = toStr(body.nama).trim();
    const noHp = toStr(body.noHp).trim();
    const pin = toStr(body.pin).trim();
    if (!nama) return err("Nama guru wajib diisi");
    if (!noHp) return err("Nomor HP wajib diisi");
    if (!pinValid(pin, 4, 6)) return err("PIN harus 4–6 digit angka");
    const db = getDb();
    const duplikat = await db
      .select()
      .from(guru)
      .where(eq(guru.noHp, noHp));
    if (duplikat.length > 0) return err("Nomor HP ini sudah terdaftar");
    const inserted = await db
      .insert(guru)
      .values({ nama, noHp, pinHash: hashPin(pin) })
      .returning();
    const g = inserted[0];
    return ok({ id: g.id, nama: g.nama, noHp: g.noHp }, 201);
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal mendaftar guru", 500);
  }
}
