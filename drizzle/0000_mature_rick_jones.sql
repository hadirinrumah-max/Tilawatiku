CREATE TABLE IF NOT EXISTS "absensi" (
	"id" serial PRIMARY KEY NOT NULL,
	"pertemuan_id" integer NOT NULL,
	"santri_id" integer NOT NULL,
	"status" varchar(10) DEFAULT 'hadir' NOT NULL,
	"keterangan" varchar(200) DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "guru" (
	"id" serial PRIMARY KEY NOT NULL,
	"nama" varchar(120) NOT NULL,
	"no_hp" varchar(30) NOT NULL,
	"pin_hash" varchar(64) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "guru_no_hp_unique" UNIQUE("no_hp")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "kurikulum" (
	"id" serial PRIMARY KEY NOT NULL,
	"jilid" varchar(10) NOT NULL,
	"kategori" varchar(20) NOT NULL,
	"topik" text NOT NULL,
	"halaman" varchar(40) DEFAULT '' NOT NULL,
	"urutan" integer DEFAULT 0 NOT NULL,
	"keterangan" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "munaqosyah" (
	"id" serial PRIMARY KEY NOT NULL,
	"santri_id" integer NOT NULL,
	"jilid" integer NOT NULL,
	"tanggal" varchar(10) NOT NULL,
	"munaqisy" varchar(120) DEFAULT '' NOT NULL,
	"fashohah_huruf" integer DEFAULT 0 NOT NULL,
	"fashohah_kalimat" integer DEFAULT 0 NOT NULL,
	"fashohah_waqof" integer DEFAULT 0 NOT NULL,
	"tajwid_makhorij" integer DEFAULT 0 NOT NULL,
	"tajwid_sifat" integer DEFAULT 0 NOT NULL,
	"tajwid_ahkam_huruf" integer DEFAULT 0 NOT NULL,
	"tajwid_ahkam_mad" integer DEFAULT 0 NOT NULL,
	"suara_lagu" integer DEFAULT 0 NOT NULL,
	"total_fashohah" integer NOT NULL,
	"total_tajwid" integer NOT NULL,
	"total_suara_lagu" integer NOT NULL,
	"keputusan" varchar(12) NOT NULL,
	"alasan_kesalahan" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "penilaian_harian" (
	"id" serial PRIMARY KEY NOT NULL,
	"santri_id" integer NOT NULL,
	"tanggal" varchar(10) NOT NULL,
	"jilid" varchar(10) NOT NULL,
	"halaman" integer NOT NULL,
	"keputusan" varchar(10) NOT NULL,
	"catatan" varchar(300) DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "pertemuan" (
	"id" serial PRIMARY KEY NOT NULL,
	"tanggal" varchar(10) NOT NULL,
	"nomor_pertemuan" integer NOT NULL,
	"jalur" varchar(20) DEFAULT 'tilawati' NOT NULL,
	"peraga_hal_aktual" varchar(40) DEFAULT '' NOT NULL,
	"buku_hal_aktual" varchar(40) DEFAULT '' NOT NULL,
	"persen_kelancaran" integer,
	"catatan" varchar(500) DEFAULT '' NOT NULL,
	"guru_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "rekaman" (
	"id" serial PRIMARY KEY NOT NULL,
	"santri_id" integer NOT NULL,
	"jilid" varchar(10) NOT NULL,
	"halaman" integer NOT NULL,
	"audio_base64" text NOT NULL,
	"mime_type" varchar(60) DEFAULT 'audio/webm' NOT NULL,
	"durasi_detik" integer DEFAULT 0 NOT NULL,
	"catatan_guru" text DEFAULT '' NOT NULL,
	"keputusan" varchar(10),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "rencana_pertemuan" (
	"id" serial PRIMARY KEY NOT NULL,
	"jalur" varchar(20) NOT NULL,
	"nomor" integer NOT NULL,
	"peraga_hal" varchar(40) DEFAULT '' NOT NULL,
	"buku_hal" varchar(40) DEFAULT '' NOT NULL,
	"persen_target" integer,
	"penanda" varchar(80) DEFAULT '' NOT NULL,
	"huruf_paud" varchar(60) DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "santri" (
	"id" serial PRIMARY KEY NOT NULL,
	"nama" varchar(120) NOT NULL,
	"jenis_kelamin" varchar(1) DEFAULT 'L' NOT NULL,
	"tempat_lahir" varchar(80) DEFAULT '' NOT NULL,
	"tanggal_lahir" varchar(10) DEFAULT '' NOT NULL,
	"alamat" varchar(250) DEFAULT '' NOT NULL,
	"kota" varchar(80) DEFAULT '' NOT NULL,
	"no_telp_wali" varchar(30) DEFAULT '' NOT NULL,
	"jilid_saat_ini" varchar(10) DEFAULT '1' NOT NULL,
	"kelompok" varchar(60) DEFAULT '' NOT NULL,
	"pin_hash" varchar(64) NOT NULL,
	"guru_id" integer,
	"buku_halaman" integer DEFAULT 1 NOT NULL,
	"peraga_halaman" integer DEFAULT 1 NOT NULL,
	"hatam_peraga" integer DEFAULT 0 NOT NULL,
	"kelancaran_terakhir" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "absensi" ADD CONSTRAINT "absensi_pertemuan_id_pertemuan_id_fk" FOREIGN KEY ("pertemuan_id") REFERENCES "public"."pertemuan"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "absensi" ADD CONSTRAINT "absensi_santri_id_santri_id_fk" FOREIGN KEY ("santri_id") REFERENCES "public"."santri"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "munaqosyah" ADD CONSTRAINT "munaqosyah_santri_id_santri_id_fk" FOREIGN KEY ("santri_id") REFERENCES "public"."santri"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "penilaian_harian" ADD CONSTRAINT "penilaian_harian_santri_id_santri_id_fk" FOREIGN KEY ("santri_id") REFERENCES "public"."santri"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "pertemuan" ADD CONSTRAINT "pertemuan_guru_id_guru_id_fk" FOREIGN KEY ("guru_id") REFERENCES "public"."guru"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "rekaman" ADD CONSTRAINT "rekaman_santri_id_santri_id_fk" FOREIGN KEY ("santri_id") REFERENCES "public"."santri"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "santri" ADD CONSTRAINT "santri_guru_id_guru_id_fk" FOREIGN KEY ("guru_id") REFERENCES "public"."guru"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
