import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { munaqosyah, santri } from "@/lib/schema";
import { err, ok } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

/**
 * Rekap untuk dicetak:
 * - perKelas: nilai munaqosyah terakhir tiap santri, dikelompokkan per kelas.
 * - siapMunaqosyah: santri yang sudah menyelesaikan satu jilid
 *   (buku sudah halaman 44 — buku Tilawati 1–5 berakhir di hal. 44 —
 *   dan belum pernah naik dari jilid tersebut).
 */
export async function GET() {
  try {
    const db = getDb();
    const semuaSantri = await db.select().from(santri);
    const semuaMunaqosyah = await db
      .select()
      .from(munaqosyah)
      .orderBy(desc(munaqosyah.tanggal), desc(munaqosyah.id));

    const terakhirPerSantri = new Map<number, typeof munaqosyah.$inferSelect>();
    for (const m of semuaMunaqosyah) {
      if (!terakhirPerSantri.has(m.santriId)) terakhirPerSantri.set(m.santriId, m);
    }

    const perKelas: Record<string, Array<Record<string, unknown>>> = {};
    for (const s of semuaSantri) {
      const kelas = s.kelompok || "(tanpa kelas)";
      const m = terakhirPerSantri.get(s.id);
      const row = {
        id: s.id,
        nama: s.nama,
        jilidSaatIni: s.jilidSaatIni,
        bukuHalaman: s.bukuHalaman,
        hatamPeraga: s.hatamPeraga,
        kelancaranTerakhir: s.kelancaranTerakhir,
        munaqosyahTerakhir: m
          ? {
              jilid: m.jilid,
              tanggal: m.tanggal,
              totalFashohah: m.totalFashohah,
              totalTajwid: m.totalTajwid,
              totalSuaraLagu: m.totalSuaraLagu,
              keputusan: m.keputusan,
            }
          : null,
      };
      if (!perKelas[kelas]) perKelas[kelas] = [];
      perKelas[kelas].push(row);
    }

    const siapMunaqosyah = semuaSantri
      .filter((s) => s.jilidSaatIni !== "PAUD" && s.jilidSaatIni !== "6" && s.bukuHalaman >= 44)
      .map((s) => ({
        id: s.id,
        nama: s.nama,
        kelompok: s.kelompok,
        jilidSaatIni: s.jilidSaatIni,
        bukuHalaman: s.bukuHalaman,
        hatamPeraga: s.hatamPeraga,
        kelancaranTerakhir: s.kelancaranTerakhir,
      }));

    return ok({ perKelas, siapMunaqosyah });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Gagal memuat rekap", 500);
  }
}
