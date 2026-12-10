import { asc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { rencanaPertemuan } from "@/lib/schema";
import { err, ok, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Rencana pertemuan dari kurikulum. ?jalur=tilawati (60) | paud (40). */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jalur = toStr(searchParams.get("jalur"), "tilawati");
    const db = getDb();
    const rows = await db
      .select()
      .from(rencanaPertemuan)
      .orderBy(asc(rencanaPertemuan.nomor));
    return ok({
      rencana: rows.filter((r) => r.jalur === jalur),
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat rencana", 500);
  }
}
