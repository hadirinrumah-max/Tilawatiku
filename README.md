# TilawatiKu — Aplikasi Guru Ngaji Metode Tilawati

Aplikasi web berbahasa Indonesia untuk guru ngaji dan santri Metode Tilawati:
kelola santri, jurnal pertemuan harian, absensi, progres, **munaqosyah kenaikan
jilid digital**, modul materi & lagu Rost, rekaman suara santri, dan rekap siap
cetak. Satu instalasi = satu tempat mengaji, dengan database sendiri.

**Netral:** aplikasi hanya memakai Metode Tilawati (jilid, munaqosyah, lagu
Rost). Tidak ada nama, logo, atau alamat lembaga mana pun di aplikasi ini.
Tidak ada fitur SPP/keuangan, isi buku Tilawati lengkap (aplikasi hanya
merujuk "Jilid X halaman Y"), penilaian bacaan otomatis, atau chat antar
santri.

## Fitur

- **Layar awal** — dua tombol besar "Saya Guru" dan "Saya Santri"; tombol
  "Ganti Peran / Keluar" yang jelas di tiap layar. Sesi sederhana via
  localStorage (satu perangkat dipakai bergantian).
- **Guru** — daftar akun dengan nomor HP + PIN 4–6 digit (disimpan sebagai
  hash SHA-256, bukan plaintext). Santri masuk dengan memilih nama + PIN 4
  digit dari guru; guru bisa mereset PIN santri.
- **Kelola santri** — nama, jenis kelamin, tempat/tanggal lahir, alamat, kota,
  no. telp wali, jilid saat ini (PAUD / 1–6), kelompok/kelas. Tambah/ubah/hapus.
- **Jurnal pertemuan** — rencana 60 pertemuan Tilawati 1–5 dan 40 pertemuan
  PAUD (di-seed dari kurikulum) ditampilkan berdampingan dengan realisasi
  yang diisi guru: tanggal, nomor pertemuan, peraga/hal aktual, buku/hal
  aktual, % kelancaran aktual, catatan. Penanda Hatam Peraga (pertemuan
  15/29/45/51), PM (56–57), dan TES (58–60) ikut tampil.
- **Absensi** — centang hadir/tidak/izin per santri dalam satu layar untuk satu
  pertemuan.
- **Progres santri** — posisi buku (halaman), posisi peraga, jumlah hatam
  peraga, % kelancaran terakhir; penilaian harian lanjut/ulang halaman.
- **Munaqosyah kenaikan jilid (inti)** — pilih santri + jilid, input pengurangan
  per sub-bidang dengan aturan −1/−2/−3; total per bidang dihitung otomatis di
  server dan dibandingkan standar minimal tiap jilid (Jilid 1–2: Fashohah
  45/35, Tajwid 50/40, tanpa Suara & Lagu; Jilid 3: 35/25, 45/35, 7/5;
  Jilid 4–5: 30/20, 50/40, 7/5; Jilid 6 ikut munaqosyah Al-Qur'an, tanpa
  standar jilid). Keputusan otomatis Naik / Perbaikan / Mengulang — Naik hanya
  bila SEMUA bidang memenuhi nilai minimal. Alasan kesalahan wajib diisi.
  Bila keputusan Naik, santri otomatis maju ke jilid berikutnya.
- **Modul materi & lagu** — pokok bahasan per jilid 1–5 beserta nomor halaman
  buku, rumus lagu Rost, cara menyampaikan, target penguasaan, struktur PAUD
  45 menit, dan nyanyian huruf PAUD per pertemuan 1–40.
- **Rekaman** — santri merekam suara per halaman (MediaRecorder, maks ~5 menit
  dengan timer dan auto-stop, dengar ulang, rekam ulang, kirim ke guru).
  Rekaman disimpan sebagai audio base64 di database dan hanya didengarkan +
  diberi catatan/keputusan lanjut/ulang oleh guru — **bukan** dinilai otomatis.
- **Rekap siap cetak** — rekap nilai munaqosyah per kelas dan daftar santri
  siap munaqosyah dalam tabel rapi, tombol cetak memakai `window.print`.
- **Santri (hanya datanya sendiri)** — kartu besar "Jilid X halaman Y" dengan
  bilah progres, jadwal & materi hari ini, hasil munaqosyah + catatan
  perbaikan, belajar lagu Rost & pokok bahasan jilidnya, rekam suara.

## Teknologi

Next.js 14 (App Router) + TypeScript + Tailwind CSS + Drizzle ORM +
PostgreSQL. Berjalan di Node.js biasa — tidak butuh Bun saat runtime.

## Menjalankan di lokal

```bash
cp .env.example .env   # isi DATABASE_URL dengan URL Postgres Anda
npm install
npm run db:migrate     # membuat tabel
npm run db:seed        # isi data kurikulum (rencana + pokok bahasan + Rost)
npm run dev            # buka http://localhost:3000
```

> Seed HANYA mengisi data kurikulum (100 rencana pertemuan + 50 baris
> kurikulum). Tidak ada santri atau guru contoh — aplikasi mulai kosong.
> Buat akun guru dari layar awal, lalu daftarkan santri. Untuk menghapus
> data kurikulum: `npm run db:seed -- --clear` (data guru/santri tidak ikut
> terhapus).

## Deploy gratis (Koyeb + Neon) — dianjurkan

Tumpukan ini dipilih karena gratis, tanpa kartu kredit, dan boleh dipakai
komersial bila nanti dijual:

| Bagian | Layanan | Paket gratis |
|---|---|---|
| Aplikasi (Node.js) | Koyeb Web Service (nano) | Free — 0,1 vCPU, 512 MB RAM; tidur setelah 1 jam tanpa trafik |
| Database Postgres | Neon | Free — 1 GB/proyek, compute tidur setelah 5 menit idle lalu bangun sendiri |

**Kenapa Koyeb, bukan Render:** Render mewajibkan kartu kredit tersimpan
untuk verifikasi (otorisasi $1) meski paket gratis — dan kartu debit
Indonesia sering ditolak. Koyeb tidak minta kartu sama sekali (daftar
dengan email/GitHub). Jangan pakai Postgres gratis Koyeb — hanya 5 jam
aktif/bulan dan kedaluwarsa 90 hari; database tetap di Neon.

**Pengaturan deploy (dashboard Koyeb):** Web Service → GitHub →
repo `hadirinrumah-max/tilawatiku`, branch `main`, Builder **Buildpack**,
Build command `npm install && npm run build`, Run command `npm run start`,
Instance **nano (Free)**, Region **Frankfurt (fra)**, Port **8000 / http**,
env var `DATABASE_URL` (dari dashboard Neon, tombol Copy) dan
`NODE_ENV=production`. Migrasi TIDAK perlu dijalankan saat deploy —
tabel sudah ada di Neon sejak 10 Des 2026. Panduan langkah demi langkah
(termasuk verifikasi): `~/workspace/your_files/panduan-deploy-koyeb-tilawatiku.md`.

**Catatan teknis:** runtime memakai driver HTTP Neon
(`@neondatabase/serverless` **0.10.4, dipin — jangan naik ke 1.x**,
lihat `src/lib/db.ts`), bukan TCP `pg`, supaya query jalan lewat HTTPS
port 443 yang hampir tidak pernah diblokir. Build `next build` lolos
dengan puncak memori ±500 MB dan server produksi memakai ±115 MB,
jadi muat di instance nano 512 MB.

## Deploy gratis (Render + Neon)

> **Status 11 Des 2026: Render TERBLOKIR untuk kita** — Render menolak
> kartu (verifikasi $1) berkali-kali padahal ada saldo. Pakai Koyeb
> di atas. Bagian ini disimpan sebagai arsip bila suatu saat Render
> bisa dipakai lagi.

Tumpukan ini dipilih karena gratis dan boleh dipakai non-komersial:

| Bagian | Layanan | Paket gratis |
|---|---|---|
| Aplikasi (Node.js) | Render Web Service | Free — tidur setelah 15 menit tanpa trafik, bangun ±1 menit |
| Database Postgres | Neon | Free — 1 GB/proyek, compute tidur setelah 5 menit idle lalu bangun sendiri |

**Catatan:** jangan pakai Vercel Hobby untuk pemakaian komersial — aturannya
melarang pemakaian komersial. Jangan pakai Postgres gratis Render —
databasenya dihapus 30 hari setelah dibuat.

### Langkah deploy

1. **Database** — buat proyek baru di [Neon](https://neon.tech) (gratis, tanpa
   kartu kredit). Salin **connection string** Postgres-nya (tambahkan
   `?sslmode=require` bila belum ada).
2. **Repo** — push repo ini ke GitHub.
3. **Render** — buat Web Service baru dari repo ini (atau deploy dari
   `render.yaml` di repo: Render membaca file itu otomatis). Isi environment
   variable `DATABASE_URL` dengan connection string Neon. `preDeployCommand`
   (`npm run db:migrate`) membuat tabel secara otomatis sebelum deploy.
4. **Seed** — setelah deploy pertama, jalankan sekali dari Shell Render:
   `npm run db:seed` (mengisi data kurikulum; aplikasi mulai kosong).
5. Buka URL Render, buat akun guru, daftarkan santri.

### Batasan paket gratis (jujur)

- Render Free tidur setelah 15 menit tanpa trafik; kunjungan pertama setelah
  tidur butuh ±1 menit untuk bangun. Neon Free juga tidur setelah 5 menit
  idle (bangun sendiri saat ada koneksi, beberapa detik).
- Neon Free dibatasi 1 GB data per proyek. Rekaman suara disimpan sebagai
  base64 di database — 5 menit rekaman ≈ 1–2 MB. Untuk pemakaian ramai,
  pertimbangkan paket berbayar atau penyimpanan file terpisah.
- Sesi login hanya disimpan di localStorage perangkat (tanpa cookie server):
  bila browser dibersihkan, guru/santri perlu masuk ulang. PIN bukan
  pengganti kata sandi yang kuat — cukup untuk pemakaian satu tempat mengaji,
  bukan untuk data sensitif.
- Aplikasi ini satu instalasi per tempat mengaji; belum ada fitur
  multi-lembaga.

## Sumber data kurikulum

Semua angka dan pokok bahasan berasal dari laporan analisis materi
(`~/workspace/guru-ngaji-app/analisis-materi-tilawati.md`): File 1 (teknik
munaqosyah: standar nilai, sub-bidang, aturan −1/−2/−3, nilai Suara & Lagu),
File 2 (strategi PAUD: sebaran huruf 1–20, struktur 45 menit, 3 periode),
File 4 (rencana 60 pertemuan Tilawati 1–5), dan File 8 (pokok bahasan &
lagu Rost per jilid).

## Keputusan yang diambil (ambiguitas di materi)

1. **Rencana 60 pertemuan per pertemuan:** File 4 hanya memberi rentang
   (mis. pertemuan 1–15: peraga 1–4/5–8/9–12/13–16/17–20 berulang, buku
   1–5, kelancaran 50–90%). Distribusi per pertemuan di
   `src/lib/tilawati.ts` (`buildRencanaTilawati`) adalah tafsir atas rentang
   itu: peraga berputar tiap 5 pertemuan; buku 6–20 satu halaman per
   pertemuan (16–30), 21–35 (31–45), 36–44 (46–54, lalu 55 mengulang hal. 44,
   56–57 PM, 58–60 TES); target kelancaran 50→90% lalu 80–85%. Bila guru
   punya rincian File 4 yang lebih persis, ubah fungsi itu lalu jalankan
   ulang seed.
2. **Perbaikan vs Mengulang:** form munaqosyah hanya menulis tiga pilihan
   tanpa ambang. Aturan yang dipakai: total kekurangan dari nilai minimal
   ≤ 5 → Perbaikan, selebihnya → Mengulang (`AMBANG_PERBAIKAN` di
   `src/lib/tilawati.ts`).
3. **Siap munaqosyah:** santri dianggap siap bila bukunya sudah halaman 44
   (akhir buku Tilawati 1–5) dan belum naik jilid. Guru tetap yang memutuskan
   jadwal ujiannya.
4. **Nilai Suara & Lagu:** diinput sebagai nilai langsung 5–7 (bukan
   pengurangan), sesuai File 1 slide 13 (kombinasi penguasaan nada × volume).
5. **Naik otomatis:** bila keputusan munaqosyah "Naik", jilid santri otomatis
   maju satu tingkat dan halaman buku kembali ke 1.
6. **Doa pembuka/penutup** tidak dimasukkan — teks doa di materi hanya berupa
   gambar dan belum terkonfirmasi (lihat laporan analisis §6 butir 2).

## Struktur proyek

```
src/lib/schema.ts      — tabel: guru, santri, pertemuan, absensi,
                         penilaian_harian, munaqosyah, rekaman,
                         rencana_pertemuan, kurikulum
src/lib/tilawati.ts    — data kurikulum + standar nilai + logika munaqosyah
src/lib/db.ts          — koneksi Postgres malas (lazy)
src/lib/auth.ts        — hash PIN SHA-256 (server-only)
src/lib/seed-data.ts   — data seed kurikulum
src/app/api/*          — route handler tiap fitur
src/app/page.tsx       — layar awal + login guru/santri
src/components/GuruApp.tsx    — semua tab guru
src/components/SantriApp.tsx  — semua tab santri (+ perekam suara)
scripts/seed.ts        — seed data kurikulum
```
