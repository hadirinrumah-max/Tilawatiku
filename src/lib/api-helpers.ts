import { NextResponse } from "next/server";

export function ok(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function err(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function toInt(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function toNum(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function toStr(v: unknown, fallback = ""): string {
  if (v === null || v === undefined) return fallback;
  return String(v);
}

const BULAN: Record<string, string> = {
  januari: "01", februari: "02", maret: "03", april: "04", mei: "05",
  juni: "06", juli: "07", agustus: "08", september: "09", oktober: "10",
  november: "11", desember: "12",
  jan: "01", feb: "02", mar: "03", apr: "04", jun: "06", jul: "07",
  agu: "08", sep: "09", okt: "10", nov: "11", des: "12",
  january: "01", february: "02", march: "03", may: "05", june: "06",
  july: "07", august: "08", october: "10", december: "12",
};

/**
 * Normalisasi tanggal lahir ke ISO (YYYY-MM-DD).
 * Di sebagian HP Android, input tanggal jatuh kembali ke kolom teks bebas
 * sehingga tanggal bisa terkirim sebagai "12/06/2022" atau "12 Juni 2022"
 * — keduanya diubah ke ISO di sini. Kembalikan "" bila kosong dan null
 * bila formatnya tidak dikenali.
 */
export function normalisasiTanggal(v: unknown): string | null {
  const s = toStr(v).trim();
  if (!s) return "";
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  m = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (m) {
    const b = BULAN[m[2].toLowerCase()];
    if (b) return `${m[3]}-${b}-${m[1].padStart(2, "0")}`;
  }
  return null;
}

/** Terjemahkan pesan error database ke bahasa yang dimengerti pengguna. */
export function pesanDb(e: unknown, fallback: string): string {
  const msg = e instanceof Error ? e.message : "";
  if (/value too long for type character/i.test(msg))
    return "Ada isian yang terlalu panjang. Periksa lagi isian formulir (mis. tanggal lahir).";
  return fallback;
}
