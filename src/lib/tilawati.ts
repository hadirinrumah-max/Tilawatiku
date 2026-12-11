/**
 * Data kurikulum Metode Tilawati + logika hitung munaqosyah.
 *
 * SUMBER: laporan analisis materi orangtua Akawa
 * (~/workspace/guru-ngaji-app/analisis-materi-tilawati.md).
 * Semua angka & pokok bahasan di bawah diambil dari laporan itu.
 * Bila ada ambiguitas, pilihan yang diambil dicatat di README.md.
 *
 * NETRAL: tidak ada nama/logo/alamat lembaga mana pun di sini.
 */

// ---------------------------------------------------------------------------
// Standar nilai munaqosyah kenaikan jilid (File 1 slide 9)
// Jilid 6 tidak punya standar jilid — materinya ikut munaqosyah Al-Qur'an.
// ---------------------------------------------------------------------------

export interface StandarBidang {
  maks: number;
  min: number;
}

export interface StandarJilid {
  fashohah: StandarBidang;
  tajwid: StandarBidang;
  /** null = tidak dinilai (jilid 1–2). */
  suaraLagu: StandarBidang | null;
}

export const STANDAR_MUNAQOSYAH: Record<number, StandarJilid> = {
  1: {
    fashohah: { maks: 45, min: 35 },
    tajwid: { maks: 50, min: 40 },
    suaraLagu: null,
  },
  2: {
    fashohah: { maks: 45, min: 35 },
    tajwid: { maks: 50, min: 40 },
    suaraLagu: null,
  },
  3: {
    fashohah: { maks: 35, min: 25 },
    tajwid: { maks: 45, min: 35 },
    suaraLagu: { maks: 7, min: 5 },
  },
  4: {
    fashohah: { maks: 30, min: 20 },
    tajwid: { maks: 50, min: 40 },
    suaraLagu: { maks: 7, min: 5 },
  },
  5: {
    fashohah: { maks: 30, min: 20 },
    tajwid: { maks: 50, min: 40 },
    suaraLagu: { maks: 7, min: 5 },
  },
};

/** Sub-bidang yang berlaku per jilid (File 1 slide 8). */
export const SUB_BIDANG: Record<
  number,
  { fashohah: string[]; tajwid: string[]; suaraLagu: boolean }
> = {
  1: {
    fashohah: ["Muro'atul Huruf wal Harokat", "Muro'atul Kalimat wal Ayat"],
    tajwid: ["Makhorijul Huruf", "Sifatul Huruf", "Ahkamul Mad wal Qoshr"],
    suaraLagu: false,
  },
  2: {
    fashohah: ["Muro'atul Huruf wal Harokat", "Muro'atul Kalimat wal Ayat"],
    tajwid: ["Makhorijul Huruf", "Sifatul Huruf", "Ahkamul Mad wal Qoshr"],
    suaraLagu: false,
  },
  3: {
    fashohah: ["Muro'atul Huruf wal Harokat", "Muro'atul Kalimat wal Ayat"],
    tajwid: [
      "Makhorijul Huruf",
      "Sifatul Huruf",
      "Ahkamul Huruf",
      "Ahkamul Mad wal Qoshr",
    ],
    suaraLagu: true,
  },
  4: {
    fashohah: [
      "Muro'atul Huruf wal Harokat",
      "Muro'atul Kalimat wal Ayat",
      "Al-Waqfu wal Ibtida'",
    ],
    tajwid: [
      "Makhorijul Huruf",
      "Sifatul Huruf",
      "Ahkamul Huruf",
      "Ahkamul Mad wal Qoshr",
    ],
    suaraLagu: true,
  },
  5: {
    fashohah: [
      "Muro'atul Huruf wal Harokat",
      "Muro'atul Kalimat wal Ayat",
      "Al-Waqfu wal Ibtida'",
    ],
    tajwid: [
      "Makhorijul Huruf",
      "Sifatul Huruf",
      "Ahkamul Huruf",
      "Ahkamul Mad wal Qoshr",
    ],
    suaraLagu: true,
  },
};

// ---------------------------------------------------------------------------
// Logika hitung munaqosyah
// Aturan pengurangan (File 1 slide 10–12): salah lalu bisa membetulkan
// setelah disuruh mengulang = −1; setelah ditunjukkan tanpa dicontohkan
// = −2; tidak bisa membetulkan setelah ditunjukkan = −3.
// Total bidang = nilai maks − jumlah pengurangan (dibatasi 0).
// Naik hanya bila SEMUA bidang memenuhi nilai minimal (File 1 slide 8).
// ---------------------------------------------------------------------------

export interface PenguranganInput {
  fashohahHuruf: number;
  fashohahKalimat: number;
  fashohahWaqof: number;
  tajwidMakhorij: number;
  tajwidSifat: number;
  tajwidAhkamHuruf: number;
  tajwidAhkamMad: number;
  /** Nilai langsung 5–7 (jilid 3–5); 0 = tidak dinilai. */
  suaraLagu: number;
}

export type KeputusanMunaqosyah = "naik" | "perbaikan" | "mengulang";

export interface HasilMunaqosyah {
  totalFashohah: number;
  totalTajwid: number;
  totalSuaraLagu: number;
  keputusan: KeputusanMunaqosyah;
  /** Total kekurangan dari nilai minimal di bidang yang belum lulus. */
  kekurangan: number;
  lulusFashohah: boolean;
  lulusTajwid: boolean;
  lulusSuaraLagu: boolean;
}

/**
 * Ambang Perbaikan vs Mengulang TIDAK ada di materi (form hanya menulis
 * pilihan "Naik / Perbaikan / Mengulang"). Aturan yang dipakai di sini:
 * total kekurangan ≤ 5 → Perbaikan, selebihnya → Mengulang.
 * Lihat README.md bagian "Keputusan yang diambil".
 */
export const AMBANG_PERBAIKAN = 5;

export function hitungMunaqosyah(
  jilid: number,
  p: PenguranganInput,
): HasilMunaqosyah {
  const standar = STANDAR_MUNAQOSYAH[jilid];
  if (!standar) {
    throw new Error(
      `Jilid ${jilid} tidak punya standar munaqosyah jilid (jilid 6 ikut munaqosyah Al-Qur'an).`,
    );
  }
  // Waqfu wal Ibtida' hanya jilid 4–5; Ahkamul Huruf hanya jilid 3–5.
  const waqof = jilid >= 4 ? p.fashohahWaqof : 0;
  const ahkamHuruf = jilid >= 3 ? p.tajwidAhkamHuruf : 0;

  const totalFashohah = Math.max(
    0,
    standar.fashohah.maks - (p.fashohahHuruf + p.fashohahKalimat + waqof),
  );
  const totalTajwid = Math.max(
    0,
    standar.tajwid.maks -
      (p.tajwidMakhorij + p.tajwidSifat + ahkamHuruf + p.tajwidAhkamMad),
  );
  const totalSuaraLagu = standar.suaraLagu ? p.suaraLagu : 0;

  const lulusFashohah = totalFashohah >= standar.fashohah.min;
  const lulusTajwid = totalTajwid >= standar.tajwid.min;
  const lulusSuaraLagu = standar.suaraLagu
    ? totalSuaraLagu >= standar.suaraLagu.min
    : true;

  let kekurangan = 0;
  if (!lulusFashohah) kekurangan += standar.fashohah.min - totalFashohah;
  if (!lulusTajwid) kekurangan += standar.tajwid.min - totalTajwid;
  if (standar.suaraLagu && !lulusSuaraLagu)
    kekurangan += standar.suaraLagu.min - totalSuaraLagu;

  let keputusan: KeputusanMunaqosyah;
  if (lulusFashohah && lulusTajwid && lulusSuaraLagu) {
    keputusan = "naik";
  } else if (kekurangan <= AMBANG_PERBAIKAN) {
    keputusan = "perbaikan";
  } else {
    keputusan = "mengulang";
  }

  return {
    totalFashohah,
    totalTajwid,
    totalSuaraLagu,
    keputusan,
    kekurangan,
    lulusFashohah,
    lulusTajwid,
    lulusSuaraLagu,
  };
}

export const LABEL_KEPUTUSAN: Record<KeputusanMunaqosyah, string> = {
  naik: "Naik",
  perbaikan: "Perbaikan",
  mengulang: "Mengulang",
};

// ---------------------------------------------------------------------------
// Rumus lagu Rost (File 8 slide 5)
// ---------------------------------------------------------------------------

export interface RumusRost {
  baris: string;
  rumus: string;
}

export const RUMUS_ROST: RumusRost[] = [
  { baris: "1 kalimat / baris", rumus: "Turun / Datar–Naik–Turun" },
  { baris: "2 baris", rumus: "Naik–Turun" },
  { baris: "3 baris", rumus: "Datar–Naik–Turun" },
  { baris: "4 baris", rumus: "Datar–Naik–Naik–Turun" },
  { baris: "5 baris", rumus: "Datar–Naik–Naik–Naik–Turun" },
  { baris: "1 halaman 3 baris", rumus: "1 Datar – 2 Naik – 3 Turun" },
  { baris: "6 baris", rumus: "1 Datar – 2 Naik – 3 Turun – 4 Datar – 5 Naik – 6 Turun" },
  { baris: "7 baris", rumus: "… – 7 awali Datar, akhiri Turun" },
  { baris: "8 baris", rumus: "… – 7 Datar – 8 awali Naik, akhiri Turun" },
];

/** Manfaat lagu & alasan memakai Rost (File 8 slide 3–4). */
export const TENTANG_ROST = {
  manfaat: [
    "Mendukung kebenaran & kemudahan membaca Al-Qur'an",
    "Membuat semarak & menumbuhkan semangat membaca Al-Qur'an",
    "Menyeimbangkan fungsi otak kanan & kiri",
    "Mengikuti sunnah Nabi (hadis riwayat an-Nasa'i & al-Hakim; Abu Dawud)",
  ],
  mengapaRost: [
    "Sederhana",
    "Mudah diingat & dipahami",
    "Lebih efektif meningkatkan kemampuan membaca Al-Qur'an",
  ],
};

// ---------------------------------------------------------------------------
// Pokok bahasan per jilid (File 8 slide 7–16), lengkap dengan halaman buku
// ---------------------------------------------------------------------------

export interface PokokBahasan {
  topik: string;
  halaman: string;
}

export const POKOK_BAHASAN: Record<string, PokokBahasan[]> = {
  "1": [
    { topik: "Huruf hijaiyah berharakat fathah tidak bersambung", halaman: "1–32" },
    { topik: "Fathah bersambung", halaman: "33–44" },
    { topik: "Huruf hijaiyah asli", halaman: "1–31" },
    { topik: "Angka Arab", halaman: "13–36" },
  ],
  "2": [
    { topik: "Kalimat berharakat fathah, kasrah, dhommah", halaman: "1" },
    { topik: "Fathatain, kasratain, dhommatain", halaman: "9" },
    { topik: "Bentuk-bentuk ta'", halaman: "18" },
    { topik: "Kalimah/bacaan panjang satu alif", halaman: "20" },
    { topik: "Fathah/kasrah/dhommah panjang", halaman: "28" },
    {
      topik: "Dhommah diikuti wawu sukun, baik ada alif maupun tidak, tetap dibaca dengan panjang yang sama",
      halaman: "42",
    },
  ],
  "3": [
    { topik: "Lam sukun", halaman: "1" },
    { topik: "Lam sukun didahului alif & huruf berharakat", halaman: "2" },
    { topik: "Mim sukun", halaman: "5" },
    { topik: "Sin–syin sukun", halaman: "6" },
    { topik: "Ra' sukun", halaman: "7" },
    { topik: "Hamzah, ta', 'ain sukun", halaman: "10" },
    { topik: "Fathah diikuti wawu sukun", halaman: "15" },
    { topik: "Fathah diikuti ya' sukun", halaman: "16" },
    { topik: "Fa', dzal, dha' sukun", halaman: "25" },
    { topik: "Tsa', kha', kho' sukun", halaman: "26" },
    { topik: "Ghain, za', shad, kaf, ha', dhad sukun", halaman: "35" },
  ],
  "4": [
    { topik: "Huruf-huruf bertasydid", halaman: "1" },
    { topik: "Mad wajib & mad jaiz", halaman: "6" },
    { topik: "Bacaan nun & mim bertasydid", halaman: "9" },
    { topik: "Cara mewaqafkan", halaman: "12" },
    { topik: "Lafzhul jalalah", halaman: "14" },
    { topik: "Alif lam syamsiyah / idgham syamsi", halaman: "16" },
    { topik: "Bacaan ikhfa' hakiki", halaman: "19" },
    { topik: "Huruf muqatha'ah", halaman: "20" },
    { topik: "Wawu yang tidak bersukun", halaman: "23" },
    { topik: "Idgham bighunnah", halaman: "33" },
  ],
  "5": [
    { topik: "Nun sukun/tanwin bertemu ya'/wawu — idgham bighunnah", halaman: "1" },
    { topik: "Huruf sukun dibaca memantul — qalqalah", halaman: "5" },
    { topik: "Nun sukun/tanwin bertemu ba' — iqlab", halaman: "8" },
    { topik: "Mim sukun bertemu mim/ba' — idgham mimi, ikhfa' syafawi", halaman: "11" },
    { topik: "Nun sukun/tanwin bertemu lam/ra' — idgham bilaghunnah", halaman: "18" },
    { topik: "Lam sukun bertemu ra'", halaman: "19" },
    { topik: "Nun sukun/tanwin bertemu huruf halqi — idhar halqi", halaman: "20" },
    { topik: "Huruf muqaththa'ah", halaman: "34" },
    { topik: "Mad lazim mutsaqqal kalimi & mad lazim mukhaffaf harfi", halaman: "41" },
    { topik: "Tanda-tanda waqaf / rumus-rumus waqaf", halaman: "42" },
  ],
};

// ---------------------------------------------------------------------------
// Latihan umum per jilid (~/workspace/guru-ngaji-app/materi-latihan-umum-jilid-1-5.md)
// Disusun mengikuti urutan pokok bahasan tiap jilid. BUKAN salinan isi buku
// Tilawati — contoh bacaan memakai huruf, kata, dan ayat umum yang biasa
// dipakai belajar Al-Qur'an. Buku fisik tetap jadi pegangan utama; aplikasi
// hanya merujuk "Jilid X halaman Y" sesuai nomor halaman di modul Materi.
// ---------------------------------------------------------------------------

export interface LatihanItem {
  judul: string;
  isi: string;
}

export interface LatihanUmum {
  tujuan: string;
  latihan: LatihanItem[];
  seringSalah: string[];
  cekSiap: string;
}

export const LATIHAN_UMUM: Record<string, LatihanUmum> = {
  "1": {
    tujuan:
      "Santri mengenal semua huruf hijaiyah, membunyikannya dengan fathah yang benar, dan bisa membaca huruf yang bersambung.",
    latihan: [
      {
        judul: "Huruf tunggal berfathah (tidak bersambung)",
        isi: "ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن هـ و ي — berharakat fathah: بَ تَ ثَ جَ حَ خَ دَ ذَ رَ زَ سَ شَ صَ ضَ طَ ظَ عَ غَ فَ قَ كَ لَ مَ نَ هَـ وَ يَ. Latihan acak: guru/santri menunjuk huruf secara acak, santri membunyikan tanpa mengeja.",
      },
      {
        judul: "Huruf bersambung berfathah",
        isi: "بَ + تَ + بَ → بَتَبَ · كَ + تَ + بَ → كَتَبَ · دَ + رَ + سَ → دَرَسَ · جَ + لَ + سَ → جَلَسَ · شَ + رَ + بَ → شَرَبَ · نَ + صَ + رَ → نَصَرَ. Baca kata utuh (jangan dieja huruf per huruf), ulangi 3× sampai lancar.",
      },
      {
        judul: "Huruf asli dan angka Arab",
        isi: "Huruf asli: kenali bentuk huruf tanpa harakat, lalu sebutkan namanya. Angka Arab ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩ ١٠ — wahid, itsnain, tsalatsah, arba'ah, khamsah, sittah, sab'ah, tsamaniyah, tis'ah, 'asyarah. Latihan: tulis angka Arab 1–10, lalu baca berurutan dan acak.",
      },
    ],
    seringSalah: [
      "Huruf yang mirip tertukar: ب ت ث · ج ح خ · د ذ · ر ز · س ش · ص ض · ط ظ · ع غ · ف ق.",
      "Fathah dibaca panjang seperti mad — fathah itu pendek, satu ketukan.",
      "Huruf bersambung dibaca putus-putus seperti masih dieja.",
    ],
    cekSiap:
      "Santri bisa membaca huruf dan kata berfathah (bersambung dan tidak) secara acak selama ±5 menit, tartil, tanpa mengeja. Standar nilai munaqosyah Jilid 1: Fashohah 45/35, Tajwid 50/40.",
  },
  "2": {
    tujuan:
      "Santri membedakan tiga harakat, membaca tanwin dengan benar, dan memanjangkan bacaan satu alif di tempatnya.",
    latihan: [
      {
        judul: "Tiga harakat",
        isi: "بَ بِ بُ · تَ تِ تُ · كَ كِ كُ · سَ سِ سُ · مَ مِ مُ. Kata: كَتَبَ — كُتِبَ — كِتَابٌ · عَلِمَ — عُلِمَ · سَمِعَ — سُمِعَ. Satu kata dibaca tiga kali dengan harakat berbeda, perhatikan perubahan bunyi.",
      },
      {
        judul: "Tanwin",
        isi: "Fathatain: كِتَابًا — بَيْتًا · Kasratain: كِتَابٍ — بَيْتٍ · Dhommatain: كِتَابٌ — بَيْتٌ. Baca kata dengan tanwin di akhir, dengarkan bunyi “n” yang muncul, jangan ditambah huruf nun. Kata umum: مُحَمَّدٌ — رَسُولٌ — كَرِيمٌ — عَظِيمٌ — حَكِيمٌ.",
      },
      {
        judul: "Bentuk-bentuk ta'",
        isi: "Ta' marbuthah (ة): dibaca “h” saat waqaf, “t” saat washal — مَدْرَسَةٌ → waqaf: مَدْرَسَهْ. Ta' mabsuthah (ت): tetap “t” — بَيْتٌ — زَيْتٌ. Baca kata berakhiran ة dengan waqaf dan washal, rasakan bedanya.",
      },
      {
        judul: "Bacaan panjang satu alif",
        isi: "Fathah + alif: بَا — تَا — كَا — قَالَ — كَانَ — مَا · Kasrah + ya': بِي — تِي — فِي — الَّذِي · Dhommah + wawu: بُو — تُو — كُو — يَقُولُ — نُورٌ. Bandingkan بَ (pendek) dengan بَا (panjang satu alif) — panjangnya dua ketukan, tidak lebih.",
      },
    ],
    seringSalah: [
      "Tanwin dibaca seperti nun mati yang berat, atau malah hilang bunyi “n”-nya.",
      "Bacaan panjang dibaca terlalu panjang (lebih dari satu alif) atau terlalu pendek seperti harakat biasa.",
      "Dhommah diikuti wawu sukun dibaca pendek.",
    ],
    cekSiap:
      "Santri bisa membaca kalimat tiga harakat, tanwin, dan bacaan panjang satu alif secara acak ±5 menit, tartil. Standar nilai sama dengan Jilid 1 (Fashohah 45/35, Tajwid 50/40).",
  },
  "3": {
    tujuan:
      "Santri membaca huruf sukun dengan makhraj yang tepat, mengenal bacaan lin (fathah + wawu/ya' sukun), dan mulai membaca dengan lagu Rost.",
    latihan: [
      {
        judul: "Sukun per huruf",
        isi: "Lam sukun: قُلْ — هَلْ — الْحَمْدُ · Mim sukun: لَمْ — كَمْ — أَمْ · Sin sukun: يَسْـ — اِسْمٌ · Syin sukun: يَشْـ — عَشْرٌ · Ra' sukun: اِرْجِعْ — قُرْآنٌ · Hamzah sukun: يَأْكُلُ — مُؤْمِنٌ · 'Ain sukun: يَعْلَمُ — مَعْ · Ta' sukun: يَتْـ — أَتْقَى. Baca kata, berhenti sejenak di huruf sukun, lalu lanjut — jangan menambah harakat pada huruf sukun.",
      },
      {
        judul: "Bacaan lin (fathah + wawu/ya' sukun)",
        isi: "Fathah + wawu sukun: خَوْفٌ — يَوْمٌ — قَوْلٌ — سَوْفَ · Fathah + ya' sukun: بَيْتٌ — خَيْرٌ — عَيْنٌ — لَيْلٌ. Bunyikan wawu/ya' sukun dengan lembut (lin), jangan dipanjangkan seperti mad dan jangan dibaca seperti harakat.",
      },
      {
        judul: "Sukun huruf-huruf lain",
        isi: "Fa': يَفْعَلُ — Dzal: يَذْهَبُ — Dha': يَضْرِبُ · Tsa': يَثْبُتُ — Kha': يَخْرُجُ — Kho': يَخْشَى · Ghain: يَغْفِرُ — Za': يَزْدَادُ — Shad: يَصْبِرُ — Kaf: يَكْتُبُ — Ha': يَهْدِي — Dhad: يَضِلُّ. Baca bergiliran, satu huruf sukun satu baris, sampai makhrajnya mantap.",
      },
      {
        judul: "Membaca dengan lagu Rost",
        isi: "Rumus dasar (1 baris): turun, atau datar–naik–turun. 2 baris: naik–turun. 3 baris: datar–naik–turun. Latihan: baca tiga baris latihan sukun di atas dengan pola datar–naik–turun, suara lantang dan tenang. Mulai Jilid 3, bidang Suara & Lagu ikut dinilai di munaqosyah (nilai 7/5).",
      },
    ],
    seringSalah: [
      "Huruf sukun diberi harakat (mis. قُلْ dibaca قُلَ).",
      "Lin dibaca seperti mad (خَوْفٌ dipanjangkan) atau seperti huruf berharakat biasa.",
      "Lagu Rost tidak konsisten — nada naik-turunnya hilang saat fokus ke tajwid.",
    ],
    cekSiap:
      "Santri bisa membaca huruf sukun dan bacaan lin secara acak ±5 menit dengan lagu Rost. Standar nilai Jilid 3: Fashohah 35/25, Tajwid 45/35, Suara & Lagu 7/5.",
  },
  "4": {
    tujuan:
      "Santri membaca tasydid dengan tekanan yang benar, membedakan mad wajib dan mad jaiz, mewaqafkan dengan benar, dan membaca lafzhul jalalah dengan tepat.",
    latihan: [
      {
        judul: "Tasydid",
        isi: "Huruf bertasydid dibaca dobel (ditekan, dua ketukan): رَبَّ — شَدَّ — مَدَّ · عَلَّمَ — قَدَّمَ — سَبَّحَ. Nun bertasydid (ghunnah): إِنَّ — أَنَّ — مِنَّةٌ — جَنَّةٌ · Mim bertasydid (ghunnah): أُمَّ — عَمَّ — ثُمَّ. Bandingkan عَلِمَ (tanpa tasydid) dengan عَلَّمَ (bertasydid) — dengarkan tekanannya.",
      },
      {
        judul: "Mad wajib dan mad jaiz",
        isi: "Mad wajib muttashil (mad + hamzah satu kata): جَاءَ — سَمَاءٌ — سُوءٌ — dibaca 4–5 harakat. Mad jaiz munfashil (mad di akhir kata + hamzah di awal kata berikut): بِمَا أُنْزِلَ — قَالُوا آمَنَّا — dibaca 2, 4, atau 5 harakat. Baca kata mad wajib dengan panjang yang konsisten, jangan berubah-ubah di tengah bacaan.",
      },
      {
        judul: "Lafzhul jalalah",
        isi: "Dibaca tebal (tafkhim) bila sebelumnya fathah/dhommah: قَالَ اللهُ — رَسُولُ اللهِ. Dibaca tipis (tarqiq) bila sebelumnya kasrah: بِسْمِ اللهِ — عَبْدِ اللهِ. Baca pasangan kata di atas, rasakan tebal-tipisnya lafazh Allah.",
      },
      {
        judul: "Idgham syamsi dan ikhfa'",
        isi: "Alif lam syamsiyah: lam tidak dibaca, huruf sesudahnya bertasydid — الشَّمْسُ — النَّاسُ — الرَّحْمَنُ. Ikhfa' hakiki (nun sukun/tanwin bertemu 15 huruf ikhfa'): مِنْ شَرِّ — أَنْ تَعْبُدُوا — كُنْتُمْ. Baca dengan ghunnah yang samar (ikhfa'), jangan ditegaskan seperti idhar.",
      },
      {
        judul: "Waqaf dan ibtida'",
        isi: "Waqaf di akhir ayat: tanwin fathah menjadi mad (satu alif) — عَلِيمًا → عَلِيمَا. Waqaf di ta' marbuthah: menjadi “h” — مَدْرَسَةٌ → مَدْرَسَهْ. Ibtida': mulai kembali dari kata yang maknanya utuh, bukan dari tengah susunan yang menggantung. Baca satu ayat pendek, berhenti di tempat waqaf yang benar, lalu ulangi dari awal ayat.",
      },
    ],
    seringSalah: [
      "Tasydid dibaca seperti huruf biasa (tanpa tekanan).",
      "Mad wajib dibaca pendek seperti mad thabi'i, atau mad jaiz dibaca terlalu panjang tidak konsisten.",
      "Lafzhul jalalah selalu dibaca tebal, padahal setelah kasrah harus tipis.",
      "Berhenti di tengah ayat lalu memulai dari kata yang maknanya menggantung.",
    ],
    cekSiap:
      "Santri bisa membaca tasydid, mad, lafzhul jalalah, dan ikhfa' secara acak ±5 menit dengan waqaf yang benar dan lagu Rost. Standar nilai Jilid 4: Fashohah 30/20, Tajwid 50/40, Suara & Lagu 7/5. Mulai Jilid 4, bidang Fashohah juga menilai Al-Waqfu wal Ibtida'.",
  },
  "5": {
    tujuan:
      "Santri menguasai seluruh hukum nun sukun/tanwin dan mim sukun, membaca qalqalah dengan pantulan yang benar, dan memahami tanda waqaf. Jilid 5 adalah jilid terakhir sebelum santri masuk Jilid 6 / Al-Qur'an.",
    latihan: [
      {
        judul: "Idgham bighunnah (nun/tanwin + ي و م ن)",
        isi: "مَنْ يَعْمَلْ — مَنْ وَجَدَ — مِنْ مَاءٍ — مِنْ نِعْمَةٍ. Leburkan nun ke huruf berikutnya dengan ghunnah (dengung) dua harakat, jangan putus.",
      },
      {
        judul: "Qalqalah",
        isi: "Huruf qalqalah: ق ط ب ج د — dibaca memantul bila sukun. Qalqalah shughra (di tengah kata): يَقْطَعُ — يَجْعَلُ — اِقْرَأْ · Qalqalah kubra (di akhir kata saat waqaf): الْحَقُّ → الْحَقْ — خَلَقَ → خَلَقْ. Baca kata qalqalah, dengarkan pantulannya — jelas tapi tidak berlebihan.",
      },
      {
        judul: "Iqlab (nun/tanwin + ب)",
        isi: "Nun berubah menjadi mim dengan ghunnah: مِنْ بَعْدِ — أَنْبِتْنَا — سَمِيعٌ بَصِيرٌ. Baca, tutup bibir seperti bunyi “m” saat bertemu ba'.",
      },
      {
        judul: "Mim sukun",
        isi: "Idgham mimi (mim + mim): لَهُمْ مَا — عَلَيْهِمْ مُؤْمِنُونَ · Ikhfa' syafawi (mim + ba'): هُمْ بِهِ — تَرْمِيهِمْ بِحِجَارَةٍ · Idhar syafawi (mim + huruf lain): لَهُمْ فِيهَا — عَلَيْهِمْ غَيْرِ. Baca tiga kelompok di atas bergantian, bedakan mana yang didengungkan dan mana yang jelas.",
      },
      {
        judul: "Idgham bilaghunnah dan idhar halqi",
        isi: "Bilaghunnah (nun/tanwin + ل ر, tanpa ghunnah): مِنْ رَبِّهِمْ — مِنْ لَدُنْهُ · Idhar halqi (nun/tanwin + huruf halqi ا هـ ع ح غ خ, dibaca jelas): مِنْ عِلْمٍ — مِنْ خَوْفٍ — عَذَابٌ أَلِيمٌ. Bandingkan مِنْ رَبِّهِمْ (lebur, tanpa dengung) dengan مِنْ عِلْمٍ (jelas, nun terdengar).",
      },
      {
        judul: "Mad lazim dan tanda waqaf",
        isi: "Mad lazim mutsaqqal kalimi: kata dengan mad diikuti tasydid — الضَّالِّينَ — الْحَاقَّةُ — dibaca 6 harakat. Huruf muqaththa'ah di awal surah: الم — الر — طسم — dibaca per huruf dengan mad lazim harfi di tempatnya. Tanda waqaf: م (wajib berhenti), لا (dilarang berhenti), ج (boleh berhenti/terus, berhenti lebih utama), صلى (boleh terus, terus lebih utama), قلى (boleh berhenti, berhenti lebih utama). Baca awal surah pendek yang diawali huruf muqaththa'ah, lalu berhenti di tanda waqaf yang benar.",
      },
    ],
    seringSalah: [
      "Idgham bighunnah dibaca tanpa ghunnah, atau idgham bilaghunnah malah didengungkan.",
      "Qalqalah tidak memantul, atau pantulannya berlebihan seperti menambah harakat.",
      "Iqlab tidak berubah menjadi mim.",
      "Mad lazim dibaca seperti mad biasa (terlalu pendek).",
    ],
    cekSiap:
      "Santri bisa membaca seluruh hukum nun dan mim, qalqalah, dan mad lazim secara acak ±5 menit dengan waqaf dan lagu Rost yang benar. Standar nilai Jilid 5: Fashohah 30/20, Tajwid 50/40, Suara & Lagu 7/5. Setelah lulus Jilid 5, santri masuk Jilid 6 / Al-Qur'an.",
  },
  "6": {
    tujuan:
      "Jilid 6 tidak punya pokok bahasan sendiri — santri yang lulus Jilid 5 langsung membaca Al-Qur'an (mushaf pojok standar), dimulai dari juz 1 dan juz-juz pendek, lalu masuk kelompok tadarus per juz.",
    latihan: [
      {
        judul: "Membaca mushaf dengan tartil",
        isi: "Baca mushaf dengan tartil, menjaga hukum-hukum Jilid 1–5 dalam bacaan yang lebih panjang, dan membiasakan waqaf–ibtida' yang benar.",
      },
    ],
    seringSalah: [
      "Hukum-hukum Jilid 1–5 (tasydid, mad, idgham, qalqalah) hilang saat membaca ayat yang panjang.",
    ],
    cekSiap:
      "Munaqosyah kenaikan juz bersifat evaluasi dan rekomendasi penguatan, bukan penentu naik/tidak — mengikuti munaqosyah Al-Qur'an, bukan munaqosyah Jilid 6 khusus.",
  },
};

/** Cara menyampaikan (File 8): jilid 1 = contoh → tirukan; jilid 2–5 = penjelasan singkat, jelas, menyenangkan. */
export const CARA_MENYAMPAIKAN: Record<string, string> = {
  "1": "Guru memberi contoh bacaan, lalu santri menirukan.",
  "2": "Beri penjelasan/komentar — singkat, jelas, menyenangkan.",
  "3": "Beri penjelasan/komentar — singkat, jelas, menyenangkan.",
  "4": "Beri penjelasan/komentar — singkat, jelas, menyenangkan.",
  "5": "Beri penjelasan/komentar — singkat, jelas, menyenangkan.",
  "6": "Guru menyimak bacaan mushaf santri, mengoreksi hukum dan waqaf, lalu memberi catatan lanjut/ulang per halaman.",
};

/** Target penguasaan (File 8 slide 6). */
export const TARGET_PENGUASAAN = [
  "Memahami pokok bahasan masing-masing jilid",
  "Mampu memberi penjelasan pokok bahasan secara singkat, jelas, menyenangkan",
  "Memahami hal-hal yang harus dihati-hati pada masing-masing jilid",
  "Menguasai lagu Rost pada masing-masing jilid",
];

// ---------------------------------------------------------------------------
// PAUD (File 2)
// Sebaran huruf pertemuan 1–20 (slide 9). Pertemuan 21–40 mengulang bacaan
// sebelumnya, diutamakan huruf yang sebagian besar santri belum kuasai.
// ---------------------------------------------------------------------------

export const PAUD_HURUF: string[] = [
  "A, BA", // 1
  "TA, TSA", // 2
  "JA, KHA", // 3
  "KHO, DA", // 4
  "DZA", // 5
  "RO", // 6
  "ZA", // 7
  "SA", // 8
  "SYA", // 9
  "SHO", // 10
  "DLO", // 11
  "THO", // 12
  "DHO", // 13
  "'A, GHO", // 14
  "FA, QO", // 15
  "KA, LA", // 16
  "MA, NA", // 17
  "WA, HA", // 18
  "LAA, A", // 19
  "YA", // 20
];

/** Struktur kegiatan 45 menit PAUD (File 2 slide 6). */
export const STRUKTUR_PAUD_45_MENIT = [
  { kegiatan: "Doa pembuka", menit: 5, cara: "Klassikal" },
  { kegiatan: "Peraga Kartu", menit: 5, cara: "Klassikal" },
  { kegiatan: "Peraga Kalender", menit: 5, cara: "Klassikal" },
  { kegiatan: "Buku", menit: 20, cara: "Individu" },
  { kegiatan: "Peraga Kalender", menit: 5, cara: "Klassikal" },
  { kegiatan: "Doa penutup", menit: 5, cara: "Klassikal" },
];

/** 3 periode PAUD (File 2 slide 5). */
export const PAUD_PERIODE = [
  {
    periode: "Periode I — pertemuan 1–20",
    isi: "Pengenalan huruf tunggal. Nyanyian “ini bunyinya…” 4 nada: datar–naik–turun–turun. Peraga dinding hal. 1–5 (pertemuan ke-20 sudah dibaca 8×).",
  },
  {
    periode: "Periode II — pertemuan 21–30",
    isi: "Latihan pengucapan 2 huruf. Nyanyian yang sama. Peraga dinding hal. 6–10 (pertemuan ke-30 sudah dibaca 4×).",
  },
  {
    periode: "Periode III — pertemuan 31–40",
    isi: "Latihan 2 huruf dengan lagu Rost 3 nada (datar–naik–turun). Peraga dinding hal. 6–10 dengan lagu Rost (pertemuan ke-40 sudah dibaca 8×). Buku hal. 34–44, baca simak bergiliran.",
  },
];

/** Evaluasi/munaqosyah PAUD (File 2 slide 20). */
export const MUNAQOSYAH_PAUD =
  "Membaca acak, waktu maksimal 5 menit atau 5 halaman, yang dibaca hal. 34–44, menggunakan lagu Rost.";

// ---------------------------------------------------------------------------
// Rencana 60 pertemuan Tilawati 1–5 (File 4)
// Pola per pertemuan di bawah adalah tafsir atas rentang di File 4
// (lihat README.md "Keputusan yang diambil").
// ---------------------------------------------------------------------------

export interface RencanaRow {
  nomor: number;
  peragaHal: string;
  bukuHal: string;
  persenTarget: number | null;
  penanda: string;
}

export function buildRencanaTilawati(): RencanaRow[] {
  const rows: RencanaRow[] = [];
  const peragaAwal = ["1–4", "5–8", "9–12", "13–16", "17–20"];
  for (let n = 1; n <= 60; n++) {
    if (n <= 15) {
      // Peraga hal. 1–4, 5–8, 9–12, 13–16, 17–20 berulang; buku hal. 1–5; 50–90%.
      rows.push({
        nomor: n,
        peragaHal: peragaAwal[(n - 1) % 5],
        bukuHal: "1–5",
        persenTarget: Math.round(50 + ((n - 1) / 14) * 40),
        penanda: n === 15 ? "Hatam Peraga 3×" : "",
      });
    } else if (n <= 30) {
      // Peraga 1–10 / 11–20 bergantian; buku hal. 6–20; ±80–85%.
      rows.push({
        nomor: n,
        peragaHal: n % 2 === 0 ? "1–10" : "11–20",
        bukuHal: String(n - 10),
        persenTarget: n <= 20 ? 80 : 85,
        penanda: n === 29 ? "Hatam Peraga 10×" : "",
      });
    } else if (n <= 45) {
      // Buku hal. 21–35.
      rows.push({
        nomor: n,
        peragaHal: "1–20",
        bukuHal: String(n - 10),
        persenTarget: 85,
        penanda: n === 45 ? "Hatam Peraga 18×" : "",
      });
    } else {
      // Buku hal. 36–44; 51 Hatam Peraga 21×; 56–57 PM; 58–60 TES.
      const buku =
        n <= 54 ? String(n - 10) : n === 55 ? "44" : n <= 57 ? "PM" : "TES";
      rows.push({
        nomor: n,
        peragaHal: "1–20",
        bukuHal: buku,
        persenTarget: n >= 58 ? null : 85,
        penanda:
          n === 51
            ? "Hatam Peraga 21×"
            : n === 56 || n === 57
              ? "PM (Persiapan Munaqosyah)"
              : n >= 58
                ? "TES"
                : "",
      });
    }
  }
  return rows;
}

export interface RencanaPaudRow {
  nomor: number;
  huruf: string;
  peragaHal: string;
  bukuHal: string;
  penanda: string;
}

export function buildRencanaPaud(): RencanaPaudRow[] {
  const rows: RencanaPaudRow[] = [];
  for (let n = 1; n <= 40; n++) {
    if (n <= 20) {
      rows.push({
        nomor: n,
        huruf: PAUD_HURUF[n - 1],
        peragaHal: "1–5",
        bukuHal: "1–33",
        penanda: "Periode I — pengenalan huruf tunggal",
      });
    } else if (n <= 30) {
      rows.push({
        nomor: n,
        huruf: "Pengulangan huruf pertemuan 1–20 (diutamakan yang belum dikuasai)",
        peragaHal: "6–10",
        bukuHal: "1–33",
        penanda: "Periode II — latihan pengucapan 2 huruf",
      });
    } else {
      rows.push({
        nomor: n,
        huruf: "Pengulangan huruf pertemuan 1–20 (diutamakan yang belum dikuasai)",
        peragaHal: "6–10 (lagu Rost)",
        bukuHal: "34–44",
        penanda: "Periode III — 2 huruf dengan lagu Rost",
      });
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------
// Util
// ---------------------------------------------------------------------------

export const JILID_OPTIONS = ["PAUD", "1", "2", "3", "4", "5", "6"];

export function labelJilid(jilid: string | number): string {
  return String(jilid) === "PAUD" ? "PAUD" : `Jilid ${jilid}`;
}
