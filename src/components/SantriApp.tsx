"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  api,
  Btn,
  Card,
  Field,
  formatTanggal,
  inputCls,
  labelJilid,
  labelKeputusan,
  Pesan,
  SectionTitle,
  warnaKeputusan,
  type KurikulumRow,
  type Munaqosyah,
  type Pertemuan,
  type Rekaman,
  type Rencana,
  type Santri,
} from "@/components/shared";
import {
  LATIHAN_UMUM,
  MUNAQOSYAH_PAUD,
  PAUD_PERIODE,
  STRUKTUR_PAUD_45_MENIT,
} from "@/lib/tilawati";

const MAKS_REKAM_DETIK = 300; // ~5 menit
const HALAMAN_BUKU = 44; // Buku Tilawati 1–5 & PAUD berakhir di hal. 44

type TabSantri = "progres" | "jadwal" | "hasil" | "lagu" | "rekam";

const TABS_SANTRI: { id: TabSantri; label: string }[] = [
  { id: "progres", label: "Progres Saya" },
  { id: "jadwal", label: "Jadwal & Materi" },
  { id: "hasil", label: "Hasil Munaqosyah" },
  { id: "lagu", label: "Belajar Lagu" },
  { id: "rekam", label: "Rekam Suara" },
];

export default function SantriApp({
  santri,
  onKeluar,
}: {
  santri: Santri;
  onKeluar: () => void;
}) {
  const [tab, setTab] = useState<TabSantri>("progres");
  const [data, setData] = useState<Santri>(santri);

  const refresh = useCallback(async () => {
    const d = await api<Santri>(`/api/santri/${santri.id}`);
    setData(d);
  }, [santri.id]);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg text-gray-600">Assalamu&apos;alaikum,</p>
          <h1 className="text-2xl font-bold">{data.nama}</h1>
        </div>
        <Btn kind="secondary" onClick={onKeluar}>
          Ganti Peran / Keluar
        </Btn>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS_SANTRI.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-3 text-lg font-semibold ${
              tab === t.id
                ? "bg-brand-600 text-white"
                : "bg-white text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "progres" && <TabProgresSaya santri={data} />}
      {tab === "jadwal" && <TabJadwal santri={data} />}
      {tab === "hasil" && <TabHasil santri={data} />}
      {tab === "lagu" && <TabLagu santri={data} />}
      {tab === "rekam" && <TabRekam santri={data} />}
    </div>
  );
}

/* ============================ PROGRES SAYA ============================ */

function TabProgresSaya({ santri }: { santri: Santri }) {
  const persenBuku = Math.min(
    100,
    Math.round((santri.bukuHalaman / HALAMAN_BUKU) * 100),
  );
  return (
    <Card>
      <SectionTitle>Progres Saya</SectionTitle>
      <div className="rounded-2xl bg-brand-50 p-6 text-center">
        <p className="text-xl text-gray-700">Saya di</p>
        <p className="text-5xl font-extrabold text-brand-700">
          {labelJilid(santri.jilidSaatIni)}
        </p>
        <p className="mt-2 text-2xl font-bold">Halaman {santri.bukuHalaman}</p>
        <div className="mx-auto mt-4 h-6 max-w-md overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-brand-600"
            style={{ width: `${persenBuku}%` }}
          />
        </div>
        <p className="mt-2 text-lg text-gray-600">
          {persenBuku}% buku selesai (hal. {santri.bukuHalaman} dari {HALAMAN_BUKU})
        </p>
      </div>
      <div className="mt-4 grid gap-4 text-center sm:grid-cols-3">
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-3xl font-bold">{santri.peragaHalaman}</p>
          <p className="text-gray-600">Peraga halaman</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-3xl font-bold">{santri.hatamPeraga}×</p>
          <p className="text-gray-600">Hatam peraga</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-3xl font-bold">
            {santri.kelancaranTerakhir !== null ? `${santri.kelancaranTerakhir}%` : "—"}
          </p>
          <p className="text-gray-600">Kelancaran terakhir</p>
        </div>
      </div>
      {santri.kelompok && (
        <p className="mt-4 text-center text-lg text-gray-600">Kelompok: {santri.kelompok}</p>
      )}
    </Card>
  );
}

/* ============================ JADWAL & MATERI ============================ */

function TabJadwal({ santri }: { santri: Santri }) {
  const [terakhir, setTerakhir] = useState<Pertemuan | null>(null);
  const [berikutnya, setBerikutnya] = useState<Rencana | null>(null);
  const [pokok, setPokok] = useState<KurikulumRow[]>([]);

  const jalur = santri.jilidSaatIni === "PAUD" ? "paud" : "tilawati";

  useEffect(() => {
    api<{ pertemuan: Pertemuan[] }>(`/api/pertemuan?jalur=${jalur}&limit=1`)
      .then((d) => {
        const p = d.pertemuan[0] ?? null;
        setTerakhir(p);
        const nomorBerikut = p ? p.nomorPertemuan + 1 : 1;
        return api<{ rencana: Rencana[] }>(`/api/rencana?jalur=${jalur}`).then((r) => {
          setBerikutnya(r.rencana.find((x) => x.nomor === nomorBerikut) ?? null);
        });
      })
      .catch(() => undefined);
    if (santri.jilidSaatIni !== "PAUD" && santri.jilidSaatIni !== "6") {
      api<{ kurikulum: KurikulumRow[] }>(
        `/api/kurikulum?jilid=${santri.jilidSaatIni}&kategori=pokok_bahasan`,
      )
        .then((d) => setPokok(d.kurikulum))
        .catch(() => undefined);
    }
  }, [jalur, santri.jilidSaatIni]);

  return (
    <div className="grid gap-6">
      <Card>
        <SectionTitle>Jadwal & Materi Hari Ini</SectionTitle>
        {terakhir ? (
          <div className="rounded-xl bg-brand-50 p-4 text-lg">
            <p className="font-bold">Pertemuan terakhir</p>
            <p>
              {formatTanggal(terakhir.tanggal)} — pertemuan {terakhir.nomorPertemuan}
            </p>
            <p>
              Peraga hal. {terakhir.peragaHalAktual || "—"} · Buku hal. {terakhir.bukuHalAktual || "—"}
              {terakhir.persenKelancaran !== null ? ` · Kelancaran ${terakhir.persenKelancaran}%` : ""}
            </p>
            {terakhir.catatan && <p className="text-gray-600">Catatan guru: {terakhir.catatan}</p>}
          </div>
        ) : (
          <p className="text-lg text-gray-600">Belum ada pertemuan yang dicatat guru.</p>
        )}
        {berikutnya && (
          <div className="mt-4 rounded-xl bg-gray-50 p-4 text-lg">
            <p className="font-bold">Pertemuan berikutnya (rencana)</p>
            <p>
              Pertemuan {berikutnya.nomor} — peraga hal. {berikutnya.peragaHal || "—"} · buku hal.{" "}
              {berikutnya.bukuHal || "—"}
              {berikutnya.persenTarget !== null ? ` · target kelancaran ${berikutnya.persenTarget}%` : ""}
            </p>
            {berikutnya.hurufPaud && <p>Huruf: {berikutnya.hurufPaud}</p>}
            {berikutnya.penanda && (
              <p className="font-semibold text-brand-700">{berikutnya.penanda}</p>
            )}
          </div>
        )}
      </Card>

      {santri.jilidSaatIni === "PAUD" ? (
        <Card>
          <SectionTitle>Struktur Belajar PAUD (45 menit)</SectionTitle>
          <ul className="space-y-2 text-lg">
            {STRUKTUR_PAUD_45_MENIT.map((s) => (
              <li key={s.kegiatan} className="flex justify-between rounded-xl bg-gray-50 px-4 py-3">
                <span className="font-semibold">{s.kegiatan}</span>
                <span className="text-gray-600">{s.menit} menit · {s.cara}</span>
              </li>
            ))}
          </ul>
          <h3 className="mb-2 mt-6 text-xl font-bold">Tiga periode PAUD</h3>
          <ul className="space-y-2 text-lg text-gray-700">
            {PAUD_PERIODE.map((p) => (
              <li key={p.periode}>
                <span className="font-bold">{p.periode}:</span> {p.isi}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-lg text-gray-700">
            <span className="font-bold">Evaluasi/munaqosyah PAUD:</span> {MUNAQOSYAH_PAUD}
          </p>
        </Card>
      ) : (
        <Card>
          <SectionTitle>Pokok Bahasan {labelJilid(santri.jilidSaatIni)}</SectionTitle>
          {pokok.length === 0 && (
            <p className="text-lg text-gray-600">
              {santri.jilidSaatIni === "6"
                ? "Jilid 6 mengikuti munaqosyah Al-Qur'an."
                : "Pokok bahasan belum tersedia."}
            </p>
          )}
          <ul className="space-y-2 text-lg">
            {pokok.map((p) => (
              <li key={p.id} className="flex justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                <span>{p.topik}</span>
                <span className="shrink-0 font-semibold">hal. {p.halaman}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/* ============================ HASIL MUNAQOSYAH ============================ */

function TabHasil({ santri }: { santri: Santri }) {
  const [riwayat, setRiwayat] = useState<Munaqosyah[]>([]);

  useEffect(() => {
    api<{ munaqosyah: Munaqosyah[] }>(`/api/munaqosyah?santriId=${santri.id}`)
      .then((d) => setRiwayat(d.munaqosyah))
      .catch(() => undefined);
  }, [santri.id]);

  return (
    <Card>
      <SectionTitle>Hasil Munaqosyah Saya</SectionTitle>
      {riwayat.length === 0 && (
        <p className="text-lg text-gray-600">
          Belum ada hasil munaqosyah. Terus berlatih — guru akan mengujimu saat sudah siap!
        </p>
      )}
      <ul className="space-y-4">
        {riwayat.map((m) => (
          <li key={m.id} className="rounded-xl border border-gray-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xl font-bold">
                Munaqosyah Jilid {m.jilid} · {formatTanggal(m.tanggal)}
              </p>
              <span className={`rounded-full px-3 py-1 text-base font-semibold ${warnaKeputusan(m.keputusan)}`}>
                {labelKeputusan(m.keputusan)}
              </span>
            </div>
            <p className="mt-2 text-lg text-gray-700">
              Fashohah {m.totalFashohah} · Tajwid {m.totalTajwid}
              {m.totalSuaraLagu > 0 ? ` · Suara & Lagu ${m.totalSuaraLagu}` : ""}
            </p>
            <p className="mt-2 text-lg text-gray-700">
              <span className="font-bold">Yang harus diperbaiki:</span> {m.alasanKesalahan}
            </p>
            {m.munaqisy && <p className="text-gray-600">Diuji oleh: {m.munaqisy}</p>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ============================ BELAJAR LAGU ============================ */

function TabLagu({ santri }: { santri: Santri }) {
  const [rost, setRost] = useState<KurikulumRow[]>([]);
  const [pokok, setPokok] = useState<KurikulumRow[]>([]);
  const [rencanaPaud, setRencanaPaud] = useState<Rencana[]>([]);

  useEffect(() => {
    api<{ kurikulum: KurikulumRow[] }>("/api/kurikulum?kategori=rost")
      .then((d) => setRost(d.kurikulum))
      .catch(() => undefined);
    if (santri.jilidSaatIni === "PAUD") {
      api<{ rencana: Rencana[] }>("/api/rencana?jalur=paud")
        .then((d) => setRencanaPaud(d.rencana))
        .catch(() => undefined);
    } else if (santri.jilidSaatIni !== "6") {
      api<{ kurikulum: KurikulumRow[] }>(
        `/api/kurikulum?jilid=${santri.jilidSaatIni}&kategori=pokok_bahasan`,
      )
        .then((d) => setPokok(d.kurikulum))
        .catch(() => undefined);
    }
  }, [santri.jilidSaatIni]);

  return (
    <div className="grid gap-6">
      <Card>
        <SectionTitle>Belajar Lagu Rost</SectionTitle>
        <p className="mb-3 text-lg text-gray-600">
          Lagu Rost memakai 3 nada: <b>datar, naik, turun</b>. Ikuti rumusnya sesuai jumlah baris.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-lg">
            <thead>
              <tr className="border-b text-gray-600">
                <th className="py-2 pr-2">Jumlah baris</th>
                <th className="py-2">Rumus</th>
              </tr>
            </thead>
            <tbody>
              {rost.map((r) => (
                <tr key={r.id} className="border-b">
                  <td className="py-2 pr-2 font-semibold">{r.topik}</td>
                  <td className="py-2">{r.keterangan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {santri.jilidSaatIni === "PAUD" ? (
        <Card>
          <SectionTitle>Nyanyian Huruf PAUD</SectionTitle>
          <p className="mb-3 text-lg text-gray-600">
            Nyanyian “ini bunyinya…” — pertemuan 1–20 memakai 4 nada (datar–naik–turun–turun),
            pertemuan 31–40 memakai lagu Rost 3 nada.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-lg">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="py-2 pr-2">Pertemuan</th>
                  <th className="py-2">Huruf</th>
                </tr>
              </thead>
              <tbody>
                {rencanaPaud.map((r) => (
                  <tr key={r.id} className="border-b">
                    <td className="py-2 pr-2 font-semibold">{r.nomor}</td>
                    <td className="py-2">{r.hurufPaud}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <SectionTitle>Pokok Bahasan {labelJilid(santri.jilidSaatIni)}</SectionTitle>
            <ul className="space-y-2 text-lg">
              {pokok.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span>{p.topik}</span>
                  <span className="shrink-0 font-semibold">hal. {p.halaman}</span>
                </li>
              ))}
            </ul>
            {pokok.length === 0 && santri.jilidSaatIni === "6" && (
              <p className="text-lg text-gray-600">Jilid 6 mengikuti munaqosyah Al-Qur&apos;an.</p>
            )}
          </Card>
          {LATIHAN_UMUM[String(santri.jilidSaatIni)] && (
            <Card>
              <SectionTitle>Latihan Umum {labelJilid(santri.jilidSaatIni)}</SectionTitle>
              <p className="mb-3 text-lg text-gray-600">
                Latihan umum — bukan salinan isi buku. Buku fisik tetap jadi
                pegangan utama; latihan di rumah, lalu rekam suaramu di tab Rekam Suara.
              </p>
              <p className="mb-4 text-lg text-gray-700">
                <span className="font-bold">Tujuan:</span>{" "}
                {LATIHAN_UMUM[String(santri.jilidSaatIni)].tujuan}
              </p>
              <div className="space-y-4">
                {LATIHAN_UMUM[String(santri.jilidSaatIni)].latihan.map((l) => (
                  <div key={l.judul} className="rounded-xl bg-gray-50 px-4 py-3">
                    <p className="text-lg font-bold">{l.judul}</p>
                    <p className="mt-1 text-lg leading-relaxed text-gray-700" dir="auto">
                      {l.isi}
                    </p>
                  </div>
                ))}
              </div>
              <h3 className="mb-2 mt-6 text-xl font-bold">Yang sering salah</h3>
              <ul className="list-disc space-y-1 pl-6 text-lg text-gray-700">
                {LATIHAN_UMUM[String(santri.jilidSaatIni)].seringSalah.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h3 className="mb-2 mt-6 text-xl font-bold">Cek siap munaqosyah</h3>
              <p className="text-lg text-gray-700">
                {LATIHAN_UMUM[String(santri.jilidSaatIni)].cekSiap}
              </p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

/* ============================ REKAM SUARA ============================ */

function formatDurasi(detik: number): string {
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function TabRekam({ santri }: { santri: Santri }) {
  const [status, setStatus] = useState<"idle" | "recording" | "review">("idle");
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [mimeType, setMimeType] = useState("audio/webm");
  const [halaman, setHalaman] = useState(santri.bukuHalaman);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [riwayat, setRiwayat] = useState<Rekaman[]>([]);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const muatRiwayat = useCallback(async () => {
    const d = await api<{ rekaman: Rekaman[] }>(`/api/rekaman?santriId=${santri.id}`);
    setRiwayat(d.rekaman);
  }, [santri.id]);

  useEffect(() => {
    muatRiwayat().catch(() => undefined);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [muatRiwayat]);

  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  async function mulaiRekam() {
    setError("");
    setPesan("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime });
        setAudioBlob(blob);
        setMimeType(mime);
        setAudioUrl(URL.createObjectURL(blob));
        setStatus("review");
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
      recorderRef.current = rec;
      rec.start();
      setElapsed(0);
      setStatus("recording");
      timerRef.current = setInterval(() => {
        setElapsed((e) => {
          if (e + 1 >= MAKS_REKAM_DETIK) {
            berhentiRekam();
            return MAKS_REKAM_DETIK;
          }
          return e + 1;
        });
      }, 1000);
    } catch {
      setError("Mikrofon tidak bisa dipakai. Izinkan akses mikrofon di browser, lalu coba lagi.");
    }
  }

  function berhentiRekam() {
    stopTimer();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  function rekamUlang() {
    setAudioBlob(null);
    setAudioUrl("");
    setElapsed(0);
    setStatus("idle");
  }

  async function kirim() {
    if (!audioBlob) return;
    setError("");
    setPesan("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Gagal membaca rekaman"));
        reader.readAsDataURL(audioBlob);
      });
      const base64 = dataUrl.split(",")[1] ?? "";
      await api("/api/rekaman", {
        method: "POST",
        body: JSON.stringify({
          santriId: santri.id,
          jilid: santri.jilidSaatIni,
          halaman,
          audioBase64: base64,
          mimeType,
          durasiDetik: elapsed,
        }),
      });
      setPesan("Rekaman terkirim ke guru. Tunggu catatannya ya!");
      rekamUlang();
      await muatRiwayat();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengirim rekaman");
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <SectionTitle>Rekam Suara Saya</SectionTitle>
        <Pesan teks={pesan} />
        <Pesan teks={error} jenis="error" />
        <p className="mb-4 text-lg text-gray-600">
          Rekam bacaanmu, dengarkan dulu, lalu kirim ke guru. Maksimal 5 menit —
          rekaman berhenti sendiri kalau sudah 5 menit.
        </p>
        <div className="mb-4 max-w-xs">
          <Field label="Halaman yang dibaca">
            <input
              type="number"
              min={1}
              className={inputCls}
              value={halaman}
              onChange={(e) => setHalaman(Math.max(1, Number(e.target.value) || 1))}
            />
          </Field>
        </div>

        {status === "idle" && (
          <Btn onClick={mulaiRekam}>🎙️ Mulai Merekam</Btn>
        )}

        {status === "recording" && (
          <div className="rounded-xl bg-red-50 p-4 text-center">
            <p className="text-3xl font-bold text-red-700">{formatDurasi(elapsed)}</p>
            <p className="text-gray-600">Sedang merekam… (maks {formatDurasi(MAKS_REKAM_DETIK)})</p>
            <div className="mt-4">
              <Btn kind="danger" onClick={berhentiRekam}>Berhenti</Btn>
            </div>
          </div>
        )}

        {status === "review" && audioUrl && (
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="mb-2 text-lg font-semibold">Dengarkan dulu rekamanmu ({formatDurasi(elapsed)}):</p>
            <audio className="w-full" controls src={audioUrl} />
            <div className="mt-4 flex flex-wrap gap-3">
              <Btn onClick={kirim}>Kirim ke Guru</Btn>
              <Btn kind="secondary" onClick={rekamUlang}>Rekam Ulang</Btn>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <SectionTitle>Rekaman Saya</SectionTitle>
        {riwayat.length === 0 && <p className="text-lg text-gray-600">Belum ada rekaman.</p>}
        <ul className="space-y-4">
          {riwayat.map((r) => (
            <li key={r.id} className="rounded-xl border border-gray-200 p-4">
              <p className="text-lg font-bold">
                {labelJilid(r.jilid)} hal. {r.halaman} · {formatDurasi(r.durasiDetik)} ·{" "}
                {new Date(r.createdAt).toLocaleDateString("id-ID")}
                {r.keputusan ? (
                  <span className={`ml-2 rounded-full px-3 py-1 text-base font-semibold ${warnaKeputusan(r.keputusan)}`}>
                    {labelKeputusan(r.keputusan)}
                  </span>
                ) : (
                  <span className="ml-2 rounded-full bg-gray-100 px-3 py-1 text-base font-semibold text-gray-700">
                    Menunggu guru
                  </span>
                )}
              </p>
              <audio
                className="mt-2 w-full"
                controls
                src={`data:${r.mimeType};base64,${r.audioBase64}`}
              />
              {r.catatanGuru && (
                <p className="mt-2 text-lg text-gray-700">
                  <span className="font-bold">Catatan guru:</span> {r.catatanGuru}
                </p>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
