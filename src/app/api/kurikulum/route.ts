import { asc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { kurikulum } from "@/lib/schema";
import { err, ok, toStr } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/** Modul kurikulum. ?jilid=1..5 (pokok bahasan) atau ?kategori=rost. */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jilid = toStr(searchParams.get("jilid")).trim();
    const kategori = toStr(searchParams.get("kategori")).trim();
    const db = getDb();
    const rows = await db
      .select()
      .from(kurikulum)
      .orderBy(asc(kurikulum.urutan));
    return ok({
      kurikulum: rows.filter(
        (k) =>
          (!jilid || k.jilid === jilid) &&
          (!kategori || k.kategori === kategori),
      ),
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat kurikulum", 500);
  }
}
