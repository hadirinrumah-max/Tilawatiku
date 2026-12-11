import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Skema database TilawatiKu.
 *
 * Netral: aplikasi hanya memakai Metode Tilawati (jilid, munaqosyah, lagu
 * Rost). Tidak ada kolom lembaga — nama/logo/alamat lembaga mana pun
 * sengaja TIDAK disimpan atau ditampilkan.
 *
 * Tidak ada fitur keuangan/SPP, isi buku Tilawati lengkap, penilaian
 * bacaan otomatis, atau chat antar santri.
 */

export const guru = pgTable("guru", {
  id: serial("id").primaryKey(),
  nama: varchar("nama", { length: 120 }).notNull(),
  /** Nomor HP dipakai sebagai identitas login guru (unik). */
  noHp: varchar("no_hp", { length: 30 }).notNull().unique(),
  /** PIN 4–6 digit, disimpan sebagai hash SHA-256 (hex), bukan plaintext. */
  pinHash: varchar("pin_hash", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const santri = pgTable("santri", {
  id: serial("id").primaryKey(),
  nama: varchar("nama", { length: 120 }).notNull(),
  /** "L" atau "P". */
  jenisKelamin: varchar("jenis_kelamin", { length: 1 }).notNull().default("L"),
  tempatLahir: varchar("tempat_lahir", { length: 80 }).notNull().default(""),
  /** Disimpan ISO (YYYY-MM-DD) bila bisa dinormalisasi; dilebarkan ke 20
   * supaya tanggal yang diketik bebas (mis. "12 Juni 2022") tidak ditolak
   * database sebelum sempat dinormalisasi API (lihat normalisasiTanggal). */
  tanggalLahir: varchar("tanggal_lahir", { length: 20 }).notNull().default(""),
  alamat: varchar("alamat", { length: 250 }).notNull().default(""),
  kota: varchar("kota", { length: 80 }).notNull().default(""),
  noTelpWali: varchar("no_telp_wali", { length: 30 }).notNull().default(""),
  /** "1".."6" atau "PAUD". */
  jilidSaatIni: varchar("jilid_saat_ini", { length: 10 }).notNull().default("1"),
  /** Kelompok/kelas, mis. "A", "B", "PAUD Pagi". */
  kelompok: varchar("kelompok", { length: 60 }).notNull().default(""),
  /** PIN 4 digit dari guru, disimpan sebagai hash SHA-256 (hex). */
  pinHash: varchar("pin_hash", { length: 64 }).notNull(),
  guruId: integer("guru_id").references(() => guru.id),
  /** Posisi belajar saat ini. */
  bukuHalaman: integer("buku_halaman").notNull().default(1),
  peragaHalaman: integer("peraga_halaman").notNull().default(1),
  hatamPeraga: integer("hatam_peraga").notNull().default(0),
  /** % kelancaran terakhir (0–100), null bila belum ada. */
  kelancaranTerakhir: integer("kelancaran_terakhir"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Rencana pertemuan dari kurikulum (di-seed, bukan input guru). */
export const rencanaPertemuan = pgTable("rencana_pertemuan", {
  id: serial("id").primaryKey(),
  /** "tilawati" (60 pertemuan) atau "paud" (40 pertemuan). */
  jalur: varchar("jalur", { length: 20 }).notNull(),
  nomor: integer("nomor").notNull(),
  /** Mis. "1–4", "1–10". */
  peragaHal: varchar("peraga_hal", { length: 40 }).notNull().default(""),
  /** Mis. "1–5", "6–20", "34–44". */
  bukuHal: varchar("buku_hal", { length: 40 }).notNull().default(""),
  /** % kelancaran target kelas (null bila tidak ada target). */
  persenTarget: integer("persen_target"),
  /** Penanda: "Hatam Peraga 3×", "PM", "TES", "Periode I", dst. */
  penanda: varchar("penanda", { length: 80 }).notNull().default(""),
  /** Huruf yang diajarkan (khusus jalur PAUD), mis. "A, BA". */
  hurufPaud: varchar("huruf_paud", { length: 120 }).notNull().default(""),
});

/** Realisasi pertemuan harian yang diisi guru (pengganti lembar Realisasi File 4). */
export const pertemuan = pgTable("pertemuan", {
  id: serial("id").primaryKey(),
  tanggal: varchar("tanggal", { length: 10 }).notNull(),
  nomorPertemuan: integer("nomor_pertemuan").notNull(),
  jalur: varchar("jalur", { length: 20 }).notNull().default("tilawati"),
  peragaHalAktual: varchar("peraga_hal_aktual", { length: 40 }).notNull().default(""),
  bukuHalAktual: varchar("buku_hal_aktual", { length: 40 }).notNull().default(""),
  persenKelancaran: integer("persen_kelancaran"),
  catatan: varchar("catatan", { length: 500 }).notNull().default(""),
  guruId: integer("guru_id").references(() => guru.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const absensi = pgTable("absensi", {
  id: serial("id").primaryKey(),
  pertemuanId: integer("pertemuan_id")
    .notNull()
    .references(() => pertemuan.id),
  santriId: integer("santri_id")
    .notNull()
    .references(() => santri.id),
  /** "hadir" | "tidak" | "izin". */
  status: varchar("status", { length: 10 }).notNull().default("hadir"),
  keterangan: varchar("keterangan", { length: 200 }).notNull().default(""),
});

/** Penilaian harian: lanjut / ulang halaman (oleh guru pendamping kelas). */
export const penilaianHarian = pgTable("penilaian_harian", {
  id: serial("id").primaryKey(),
  santriId: integer("santri_id")
    .notNull()
    .references(() => santri.id),
  tanggal: varchar("tanggal", { length: 10 }).notNull(),
  jilid: varchar("jilid", { length: 10 }).notNull(),
  halaman: integer("halaman").notNull(),
  /** "lanjut" | "ulang". */
  keputusan: varchar("keputusan", { length: 10 }).notNull(),
  catatan: varchar("catatan", { length: 300 }).notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/**
 * Munaqosyah kenaikan jilid.
 * Pengurangan disimpan per sub-bidang; total per bidang & keputusan
 * dihitung di server (src/lib/tilawati.ts) saat menyimpan.
 */
export const munaqosyah = pgTable("munaqosyah", {
  id: serial("id").primaryKey(),
  santriId: integer("santri_id")
    .notNull()
    .references(() => santri.id),
  jilid: integer("jilid").notNull(),
  tanggal: varchar("tanggal", { length: 10 }).notNull(),
  munaqisy: varchar("munaqisy", { length: 120 }).notNull().default(""),
  // Fashohah — pengurangan (0 ke atas)
  fashohahHuruf: integer("fashohah_huruf").notNull().default(0),
  fashohahKalimat: integer("fashohah_kalimat").notNull().default(0),
  fashohahWaqof: integer("fashohah_waqof").notNull().default(0),
  // Tajwid — pengurangan
  tajwidMakhorij: integer("tajwid_makhorij").notNull().default(0),
  tajwidSifat: integer("tajwid_sifat").notNull().default(0),
  tajwidAhkamHuruf: integer("tajwid_ahkam_huruf").notNull().default(0),
  tajwidAhkamMad: integer("tajwid_ahkam_mad").notNull().default(0),
  // Suara & Lagu — nilai langsung 5–7 (0 = tidak dinilai, jilid 1–2)
  suaraLagu: integer("suara_lagu").notNull().default(0),
  // Hasil hitungan server (snapshot)
  totalFashohah: integer("total_fashohah").notNull(),
  totalTajwid: integer("total_tajwid").notNull(),
  totalSuaraLagu: integer("total_suara_lagu").notNull(),
  /** "naik" | "perbaikan" | "mengulang". */
  keputusan: varchar("keputusan", { length: 12 }).notNull(),
  /** Alasan kesalahan — WAJIB diisi. */
  alasanKesalahan: text("alasan_kesalahan").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Rekaman suara santri (audio disimpan sebagai base64 di kolom text). */
export const rekaman = pgTable("rekaman", {
  id: serial("id").primaryKey(),
  santriId: integer("santri_id")
    .notNull()
    .references(() => santri.id),
  jilid: varchar("jilid", { length: 10 }).notNull(),
  halaman: integer("halaman").notNull(),
  /** Audio base64 (tanpa prefix data:). BUKAN dinilai otomatis. */
  audioBase64: text("audio_base64").notNull(),
  mimeType: varchar("mime_type", { length: 60 }).notNull().default("audio/webm"),
  durasiDetik: integer("durasi_detik").notNull().default(0),
  catatanGuru: text("catatan_guru").notNull().default(""),
  /** "lanjut" | "ulang" | null (belum dinilai guru). */
  keputusan: varchar("keputusan", { length: 10 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Kurikulum: pokok bahasan per jilid + rumus lagu Rost. */
export const kurikulum = pgTable("kurikulum", {
  id: serial("id").primaryKey(),
  /** "1".."5" untuk pokok bahasan; "semua" untuk rumus Rost. */
  jilid: varchar("jilid", { length: 10 }).notNull(),
  /** "pokok_bahasan" | "rost". */
  kategori: varchar("kategori", { length: 20 }).notNull(),
  topik: text("topik").notNull(),
  /** Nomor halaman buku, mis. "1–32". Kosong untuk rumus Rost. */
  halaman: varchar("halaman", { length: 40 }).notNull().default(""),
  urutan: integer("urutan").notNull().default(0),
  /** Keterangan tambahan (mis. rumus lagu / cara menyampaikan). */
  keterangan: text("keterangan").notNull().default(""),
});
