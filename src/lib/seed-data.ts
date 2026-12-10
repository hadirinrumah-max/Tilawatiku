/**
 * Data seed kurikulum TilawatiKu — diturunkan dari src/lib/tilawati.ts
 * (sumber: laporan analisis materi).
 */
import {
  buildRencanaPaud,
  buildRencanaTilawati,
  POKOK_BAHASAN,
  RUMUS_ROST,
} from "./tilawati";

export const SEED_RENCANA_TILAWATI = buildRencanaTilawati().map((r) => ({
  jalur: "tilawati",
  nomor: r.nomor,
  peragaHal: r.peragaHal,
  bukuHal: r.bukuHal,
  persenTarget: r.persenTarget,
  penanda: r.penanda,
  hurufPaud: "",
}));

export const SEED_RENCANA_PAUD = buildRencanaPaud().map((r) => ({
  jalur: "paud",
  nomor: r.nomor,
  peragaHal: r.peragaHal,
  bukuHal: r.bukuHal,
  persenTarget: null as number | null,
  penanda: r.penanda,
  hurufPaud: r.huruf,
}));

export const SEED_KURIKULUM = [
  ...Object.entries(POKOK_BAHASAN).flatMap(([jilid, daftar]) =>
    daftar.map((p, i) => ({
      jilid,
      kategori: "pokok_bahasan",
      topik: p.topik,
      halaman: p.halaman,
      urutan: i + 1,
      keterangan: "",
    })),
  ),
  ...RUMUS_ROST.map((r, i) => ({
    jilid: "semua",
    kategori: "rost",
    topik: r.baris,
    halaman: "",
    urutan: 100 + i + 1,
    keterangan: r.rumus,
  })),
];
