"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  api,
  Btn,
  Card,
  Field,
  formatTanggal,
  hariIni,
  inputCls,
  labelJilid,
  labelKeputusan,
  Pesan,
  SectionTitle,
  warnaKeputusan,
  type AbsensiRow,
  type Guru,
  type KurikulumRow,
  type Munaqosyah,
  type Penilaian,
  type Pertemuan,
  type Rekaman,
  type RekapData,
  type Rencana,
  type Santri,
} from "@/components/shared";
import {
  CARA_MENYAMPAIKAN,
  hitungMunaqosyah,
  LABEL_KEPUTUSAN,
  LATIHAN_UMUM,
  MUNAQOSYAH_PAUD,
  PAUD_PERIODE,
  STANDAR_MUNAQOSYAH,
  STRUKTUR_PAUD_45_MENIT,
  TARGET_PENGUASAAN,
  TENTANG_ROST,
} from "@/lib/tilawati";

type TabGuru =
  | "santri"
  | "jurnal"
  | "absensi"
  | "progres"
  | "munaqosyah"
  | "materi"
  | "rekaman"
  | "rekap";

const TABS_GURU: { id: TabGuru; label: string }[] = [
  { id: "santri", label: "Santri" },
  { id: "jurnal", label: "Jurnal" },
  { id: "absensi", label: "Absensi" },
  { id: "progres", label: "Progres" },
  { id: "munaqosyah", label: "Munaqosyah" },
  { id: "materi", label: "Materi & Lagu" },
  { id: "rekaman", label: "Rekaman" },
  { id: "rekap", label: "Rekap" },
];

export default function GuruApp({
  guru,
  onKeluar,
}: {
  guru: Guru;
  onKeluar: () => void;
}) {
  const [tab, setTab] = useState<TabGuru>("santri");
  const [santriList, setSantriList] = useState<Santri[]>([]);

  const refreshSantri = useCallback(async () => {
    const d = await api<{ santri: Santri[] }>(`/api/santri?guruId=${guru.id}`);
    setSantriList(d.santri);
  }, [guru.id]);

  useEffect(() => {
    refreshSantri().catch(() => undefined);
  }, [refreshSantri]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg text-gray-600">Assalamu&apos;alaikum,</p>
          <h1 className="text-2xl font-bold">{guru.nama}</h1>
        </div>
        <Btn kind="secondary" onClick={onKeluar}>
          Ganti Peran / Keluar
        </Btn>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 print:hidden">
        {TABS_GURU.map((t) => (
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

      {tab === "santri" && (
        <TabSantri guru={guru} santriList={santriList} refresh={refreshSantri} />
      )}
      {tab === "jurnal" && <TabJurnal guru={guru} />}
      {tab === "absensi" && <TabAbsensi santriList={santriList} />}
      {tab === "progres" && (
        <TabProgres santriList={santriList} refresh={refreshSantri} />
      )}
      {tab === "munaqosyah" && (
        <TabMunaqosyah santriList={santriList} refresh={refreshSantri} />
      )}
      {tab === "materi" && <TabMateri />}
      {tab === "rekaman" && <TabRekaman santriList={santriList} />}
      {tab === "rekap" && <TabRekap />}
    </div>
  );
}

/* ============================ TAB SANTRI ============================ */

function TabSantri({
  guru,
  santriList,
  refresh,
}: {
  guru: Guru;
  santriList: Santri[];
  refresh: () => Promise<void>;
}) {
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    nama: "",
    jenisKelamin: "L",
    tempatLahir: "",
    tanggalLahir: "",
    alamat: "",
    kota: "",
    noTelpWali: "",
    jilidSaatIni: "1",
    kelompok: "",
    pin: "",
  });
  const [resetId, setResetId] = useState<number | null>(null);
  const [pinBaru, setPinBaru] = useState("");

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  function mulaiTambah() {
    setEditId(null);
    setForm({
      nama: "",
      jenisKelamin: "L",
      tempatLahir: "",
      tanggalLahir: "",
      alamat: "",
      kota: "",
      noTelpWali: "",
      jilidSaatIni: "1",
      kelompok: "",
      pin: "",
    });
  }

  function mulaiUbah(s: Santri) {
    setEditId(s.id);
    setForm({
      nama: s.nama,
      jenisKelamin: s.jenisKelamin,
      tempatLahir: s.tempatLahir,
      tanggalLahir: s.tanggalLahir,
      alamat: s.alamat,
      kota: s.kota,
      noTelpWali: s.noTelpWali,
      jilidSaatIni: s.jilidSaatIni,
      kelompok: s.kelompok,
      pin: "",
    });
  }

  async function simpan() {
    setPesan("");
    setError("");
    try {
      if (editId === null) {
        await api("/api/santri", {
          method: "POST",
          body: JSON.stringify({ ...form, guruId: guru.id }),
        });
        setPesan("Santri baru ditambahkan.");
      } else {
        const { pin: _pin, ...rest } = form;
        await api(`/api/santri/${editId}`, {
          method: "PUT",
          body: JSON.stringify(rest),
        });
        setPesan("Data santri diperbarui.");
      }
      await refresh();
      mulaiTambah();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    }
  }

  async function hapus(s: Santri) {
    if (!window.confirm(`Hapus santri ${s.nama}? Data progres & nilainya ikut terhapus.`))
      return;
    try {
      await api(`/api/santri/${s.id}`, { method: "DELETE" });
      await refresh();
      setPesan("Santri dihapus.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus");
    }
  }

  async function resetPin() {
    if (resetId === null) return;
    setError("");
    try {
      await api(`/api/santri/${resetId}/reset-pin`, {
        method: "POST",
        body: JSON.stringify({ pinBaru }),
      });
      setPesan("PIN santri berhasil direset. Beri tahu PIN baru ke santri/wali.");
      setResetId(null);
      setPinBaru("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mereset PIN");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle>{editId === null ? "Tambah Santri" : "Ubah Santri"}</SectionTitle>
        <Pesan teks={pesan} />
        <Pesan teks={error} jenis="error" />
        <div className="grid gap-4">
          <Field label="Nama lengkap">
            <input className={inputCls} value={form.nama} onChange={(e) => set("nama", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Jenis kelamin">
              <select className={inputCls} value={form.jenisKelamin} onChange={(e) => set("jenisKelamin", e.target.value)}>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </Field>
            <Field label="Jilid saat ini">
              <select className={inputCls} value={form.jilidSaatIni} onChange={(e) => set("jilidSaatIni", e.target.value)}>
                {["PAUD", "1", "2", "3", "4", "5", "6"].map((j) => (
                  <option key={j} value={j}>{labelJilid(j)}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tempat lahir">
              <input className={inputCls} value={form.tempatLahir} onChange={(e) => set("tempatLahir", e.target.value)} />
            </Field>
            <Field label="Tanggal lahir" hint="Pilih dari kalender, atau ketik 12/06/2022">
              <input type="date" className={inputCls} value={form.tanggalLahir} onChange={(e) => set("tanggalLahir", e.target.value)} />
            </Field>
          </div>
          <Field label="Alamat">
            <input className={inputCls} value={form.alamat} onChange={(e) => set("alamat", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Kota">
              <input className={inputCls} value={form.kota} onChange={(e) => set("kota", e.target.value)} />
            </Field>
            <Field label="No. telp wali">
              <input className={inputCls} value={form.noTelpWali} onChange={(e) => set("noTelpWali", e.target.value)} />
            </Field>
          </div>
          <Field label="Kelompok / kelas">
            <input className={inputCls} value={form.kelompok} onChange={(e) => set("kelompok", e.target.value)} placeholder="mis. A, B, PAUD Pagi" />
          </Field>
          {editId === null && (
            <Field label="PIN santri (4 digit, dari guru)" hint="Santri memakai PIN ini untuk masuk. Guru bisa meresetnya kapan saja.">
              <input className={inputCls} inputMode="numeric" maxLength={4} value={form.pin} onChange={(e) => set("pin", e.target.value.replace(/\D/g, ""))} placeholder="mis. 1234" />
            </Field>
          )}
          <div className="flex gap-3">
            <Btn onClick={simpan}>{editId === null ? "Tambah Santri" : "Simpan Perubahan"}</Btn>
            {editId !== null && (
              <Btn kind="secondary" onClick={mulaiTambah}>Batal</Btn>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Daftar Santri ({santriList.length})</SectionTitle>
        {santriList.length === 0 && (
          <p className="text-lg text-gray-600">
            Belum ada santri. Tambahkan santri pertama dari formulir di samping.
          </p>
        )}
        <ul className="space-y-3">
          {santriList.map((s) => (
            <li key={s.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-bold">{s.nama}</p>
                  <p className="text-gray-600">
                    {labelJilid(s.jilidSaatIni)} · hal. {s.bukuHalaman}
                    {s.kelompok ? ` · Kelompok ${s.kelompok}` : ""}
                  </p>
                  <p className="text-sm text-gray-500">
                    {s.jenisKelamin === "P" ? "Perempuan" : "Laki-laki"}
                    {s.kota ? ` · ${s.kota}` : ""}
                    {s.noTelpWali ? ` · Wali: ${s.noTelpWali}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Btn kind="secondary" onClick={() => mulaiUbah(s)}>Ubah</Btn>
                  <Btn kind="danger" onClick={() => hapus(s)}>Hapus</Btn>
                </div>
              </div>
              {resetId === s.id ? (
                <div className="mt-3 flex gap-2">
                  <input
                    className={inputCls}
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="PIN baru 4 digit"
                    value={pinBaru}
                    onChange={(e) => setPinBaru(e.target.value.replace(/\D/g, ""))}
                  />
                  <Btn onClick={resetPin}>Simpan PIN</Btn>
                  <Btn kind="ghost" onClick={() => setResetId(null)}>Batal</Btn>
                </div>
              ) : (
                <button
                  className="mt-2 text-base font-semibold text-brand-700 underline"
                  onClick={() => {
                    setResetId(s.id);
                    setPinBaru("");
                  }}
                >
                  Reset PIN santri
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/* ============================ TAB JURNAL ============================ */

function TabJurnal({ guru }: { guru: Guru }) {
  const [jalur, setJalur] = useState("tilawati");
  const [rencana, setRencana] = useState<Rencana[]>([]);
  const [realisasi, setRealisasi] = useState<Pertemuan[]>([]);
  const [nomor, setNomor] = useState(1);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    tanggal: hariIni(),
    peragaHalAktual: "",
    bukuHalAktual: "",
    persenKelancaran: "",
    catatan: "",
  });

  const muat = useCallback(async () => {
    const [r, p] = await Promise.all([
      api<{ rencana: Rencana[] }>(`/api/rencana?jalur=${jalur}`),
      api<{ pertemuan: Pertemuan[] }>(`/api/pertemuan?jalur=${jalur}&limit=200`),
    ]);
    setRencana(r.rencana);
    setRealisasi(p.pertemuan);
  }, [jalur]);

  useEffect(() => {
    muat().catch(() => undefined);
  }, [muat]);

  const rencanaAktif = rencana.find((r) => r.nomor === nomor);
  const realisasiPerNomor = useMemo(() => {
    const m = new Map<number, Pertemuan>();
    for (const p of realisasi) {
      if (!m.has(p.nomorPertemuan)) m.set(p.nomorPertemuan, p);
    }
    return m;
  }, [realisasi]);

  async function simpan() {
    setPesan("");
    setError("");
    try {
      await api("/api/pertemuan", {
        method: "POST",
        body: JSON.stringify({
          tanggal: form.tanggal,
          nomorPertemuan: nomor,
          jalur,
          peragaHalAktual: form.peragaHalAktual,
          bukuHalAktual: form.bukuHalAktual,
          persenKelancaran: form.persenKelancaran === "" ? null : Number(form.persenKelancaran),
          catatan: form.catatan,
          guruId: guru.id,
        }),
      });
      setPesan(`Realisasi pertemuan ${nomor} tersimpan.`);
      await muat();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    }
  }

  async function hapusRealisasi(id: number) {
    if (!window.confirm("Hapus realisasi pertemuan ini?")) return;
    await api(`/api/pertemuan/${id}`, { method: "DELETE" }).catch(() => undefined);
    await muat();
  }

  const maksNomor = jalur === "paud" ? 40 : 60;

  return (
    <div className="grid gap-6">
      <Card>
        <SectionTitle>Jurnal Pertemuan Harian</SectionTitle>
        <Pesan teks={pesan} />
        <Pesan teks={error} jenis="error" />
        <div className="mb-4 flex flex-wrap gap-3">
          <Field label="Jalur">
            <select className={inputCls} value={jalur} onChange={(e) => { setJalur(e.target.value); setNomor(1); }}>
              <option value="tilawati">Tilawati 1–5 (60 pertemuan)</option>
              <option value="paud">PAUD (40 pertemuan)</option>
            </select>
          </Field>
          <Field label="Nomor pertemuan">
            <select className={inputCls} value={nomor} onChange={(e) => setNomor(Number(e.target.value))}>
              {Array.from({ length: maksNomor }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>Pertemuan {n}</option>
              ))}
            </select>
          </Field>
        </div>

        {rencanaAktif && (
          <div className="mb-4 rounded-xl bg-brand-50 p-4 text-lg">
            <p className="font-bold">Rencana pertemuan {nomor}</p>
            <p>Peraga: hal. {rencanaAktif.peragaHal || "—"} · Buku: hal. {rencanaAktif.bukuHal || "—"}</p>
            {rencanaAktif.persenTarget !== null && <p>Target kelancaran: {rencanaAktif.persenTarget}%</p>}
            {rencanaAktif.hurufPaud && <p>Huruf: {rencanaAktif.hurufPaud}</p>}
            {rencanaAktif.penanda && <p className="font-semibold text-brand-700">{rencanaAktif.penanda}</p>}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tanggal">
            <input type="date" className={inputCls} value={form.tanggal} onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))} />
          </Field>
          <Field label="% kelancaran aktual (0–100)">
            <input type="number" min={0} max={100} className={inputCls} value={form.persenKelancaran} onChange={(e) => setForm((f) => ({ ...f, persenKelancaran: e.target.value }))} placeholder="mis. 85" />
          </Field>
          <Field label="Peraga / hal. aktual">
            <input className={inputCls} value={form.peragaHalAktual} onChange={(e) => setForm((f) => ({ ...f, peragaHalAktual: e.target.value }))} placeholder="mis. 1–4" />
          </Field>
          <Field label="Buku / hal. aktual">
            <input className={inputCls} value={form.bukuHalAktual} onChange={(e) => setForm((f) => ({ ...f, bukuHalAktual: e.target.value }))} placeholder="mis. 1–5" />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Catatan">
            <textarea className={inputCls} rows={2} value={form.catatan} onChange={(e) => setForm((f) => ({ ...f, catatan: e.target.value }))} />
          </Field>
        </div>
        <div className="mt-4">
          <Btn onClick={simpan}>Simpan Realisasi</Btn>
        </div>
      </Card>

      <Card>
        <SectionTitle>Rencana vs Realisasi</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead>
              <tr className="border-b text-gray-600">
                <th className="py-2 pr-2">Ke-</th>
                <th className="py-2 pr-2">Rencana peraga</th>
                <th className="py-2 pr-2">Rencana buku</th>
                <th className="py-2 pr-2">Target</th>
                <th className="py-2 pr-2">Realisasi (tgl · peraga · buku · %)</th>
                <th className="py-2 pr-2">Penanda</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {rencana.map((r) => {
                const rl = realisasiPerNomor.get(r.nomor);
                return (
                  <tr key={r.id} className="border-b align-top">
                    <td className="py-2 pr-2 font-semibold">{r.nomor}</td>
                    <td className="py-2 pr-2">{r.peragaHal || "—"}</td>
                    <td className="py-2 pr-2">{r.bukuHal || "—"}</td>
                    <td className="py-2 pr-2">{r.persenTarget !== null ? `${r.persenTarget}%` : "—"}</td>
                    <td className="py-2 pr-2">
                      {rl ? (
                        <span>
                          {formatTanggal(rl.tanggal)} · {rl.peragaHalAktual || "—"} ·{" "}
                          {rl.bukuHalAktual || "—"} · {rl.persenKelancaran !== null ? `${rl.persenKelancaran}%` : "—"}
                          {rl.catatan ? <span className="block text-sm text-gray-500">{rl.catatan}</span> : null}
                        </span>
                      ) : (
                        <span className="text-gray-400">belum diisi</span>
                      )}
                    </td>
                    <td className="py-2 pr-2 font-semibold text-brand-700">{r.penanda || ""}</td>
                    <td className="py-2">
                      {rl && (
                        <button className="text-sm font-semibold text-red-600 underline" onClick={() => hapusRealisasi(rl.id)}>
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ============================ TAB ABSENSI ============================ */

function TabAbsensi({ santriList }: { santriList: Santri[] }) {
  const [pertemuanList, setPertemuanList] = useState<Pertemuan[]>([]);
  const [pertemuanId, setPertemuanId] = useState<number>(0);
  const [status, setStatus] = useState<Record<number, string>>({});
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ pertemuan: Pertemuan[] }>("/api/pertemuan?limit=60")
      .then((d) => {
        setPertemuanList(d.pertemuan);
        if (d.pertemuan.length > 0) setPertemuanId(d.pertemuan[0].id);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!pertemuanId) return;
    api<{ absensi: AbsensiRow[] }>(`/api/absensi?pertemuanId=${pertemuanId}`)
      .then((d) => {
        const m: Record<number, string> = {};
        for (const a of d.absensi) m[a.santriId] = a.status;
        setStatus(m);
      })
      .catch(() => undefined);
  }, [pertemuanId]);

  const pertemuanAktif = pertemuanList.find((p) => p.id === pertemuanId);

  async function simpan() {
    setPesan("");
    setError("");
    try {
      const items = santriList.map((s) => ({
        santriId: s.id,
        status: status[s.id] ?? "hadir",
        keterangan: "",
      }));
      await api("/api/absensi", {
        method: "POST",
        body: JSON.stringify({ pertemuanId, items }),
      });
      setPesan("Absensi tersimpan.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan absensi");
    }
  }

  if (pertemuanList.length === 0) {
    return (
      <Card>
        <p className="text-lg text-gray-600">
          Belum ada pertemuan. Isi dulu realisasi pertemuan di tab Jurnal, lalu kembali ke sini untuk absensi.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <SectionTitle>Absensi per Pertemuan</SectionTitle>
      <Pesan teks={pesan} />
      <Pesan teks={error} jenis="error" />
      <div className="mb-4 max-w-md">
        <Field label="Pilih pertemuan">
          <select className={inputCls} value={pertemuanId} onChange={(e) => setPertemuanId(Number(e.target.value))}>
            {pertemuanList.map((p) => (
              <option key={p.id} value={p.id}>
                {formatTanggal(p.tanggal)} — pertemuan {p.nomorPertemuan} ({p.jalur})
              </option>
            ))}
          </select>
        </Field>
      </div>
      {pertemuanAktif && (
        <p className="mb-4 text-lg text-gray-600">
          Pertemuan {pertemuanAktif.nomorPertemuan} · {formatTanggal(pertemuanAktif.tanggal)} ·
          peraga {pertemuanAktif.peragaHalAktual || "—"} · buku {pertemuanAktif.bukuHalAktual || "—"}
        </p>
      )}
      {santriList.length === 0 && <p className="text-lg text-gray-600">Belum ada santri.</p>}
      <ul className="space-y-3">
        {santriList.map((s) => {
          const st = status[s.id] ?? "hadir";
          return (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
              <div>
                <p className="text-lg font-bold">{s.nama}</p>
                <p className="text-gray-600">{labelJilid(s.jilidSaatIni)}{s.kelompok ? ` · ${s.kelompok}` : ""}</p>
              </div>
              <div className="flex gap-2">
                {(["hadir", "tidak", "izin"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setStatus((m) => ({ ...m, [s.id]: v }))}
                    className={`rounded-xl px-4 py-2 text-lg font-semibold capitalize ${
                      st === v
                        ? v === "hadir"
                          ? "bg-green-600 text-white"
                          : v === "izin"
                            ? "bg-yellow-500 text-white"
                            : "bg-red-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-5">
        <Btn onClick={simpan}>Simpan Absensi</Btn>
      </div>
    </Card>
  );
}

/* ============================ TAB PROGRES ============================ */

function TabProgres({
  santriList,
  refresh,
}: {
  santriList: Santri[];
  refresh: () => Promise<void>;
}) {
  const [santriId, setSantriId] = useState<number>(0);
  const [riwayat, setRiwayat] = useState<Penilaian[]>([]);
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    tanggal: hariIni(),
    halaman: 1,
    keputusan: "lanjut",
    catatan: "",
  });
  const [posisi, setPosisi] = useState({
    bukuHalaman: 1,
    peragaHalaman: 1,
    hatamPeraga: 0,
    kelancaranTerakhir: "",
  });

  const santriAktif = santriList.find((s) => s.id === santriId) ?? santriList[0];

  useEffect(() => {
    if (santriAktif) setSantriId(santriAktif.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [santriList.length]);

  useEffect(() => {
    if (!santriAktif) return;
    setPosisi({
      bukuHalaman: santriAktif.bukuHalaman,
      peragaHalaman: santriAktif.peragaHalaman,
      hatamPeraga: santriAktif.hatamPeraga,
      kelancaranTerakhir:
        santriAktif.kelancaranTerakhir !== null ? String(santriAktif.kelancaranTerakhir) : "",
    });
    setForm((f) => ({ ...f, halaman: santriAktif.bukuHalaman }));
    api<{ penilaian: Penilaian[] }>(`/api/penilaian?santriId=${santriAktif.id}`)
      .then((d) => setRiwayat(d.penilaian))
      .catch(() => undefined);
  }, [santriAktif]);

  async function simpanPenilaian() {
    if (!santriAktif) return;
    setPesan("");
    setError("");
    try {
      await api("/api/penilaian", {
        method: "POST",
        body: JSON.stringify({
          santriId: santriAktif.id,
          tanggal: form.tanggal,
          jilid: santriAktif.jilidSaatIni,
          halaman: form.halaman,
          keputusan: form.keputusan,
          catatan: form.catatan,
        }),
      });
      setPesan(
        form.keputusan === "lanjut"
          ? "Ditandai lanjut ke halaman berikut."
          : "Ditandai ulang halaman ini.",
      );
      await refresh();
      const d = await api<{ penilaian: Penilaian[] }>(`/api/penilaian?santriId=${santriAktif.id}`);
      setRiwayat(d.penilaian);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan penilaian");
    }
  }

  async function simpanPosisi() {
    if (!santriAktif) return;
    setPesan("");
    setError("");
    try {
      await api(`/api/santri/${santriAktif.id}`, {
        method: "PUT",
        body: JSON.stringify({
          bukuHalaman: posisi.bukuHalaman,
          peragaHalaman: posisi.peragaHalaman,
          hatamPeraga: posisi.hatamPeraga,
          kelancaranTerakhir:
            posisi.kelancaranTerakhir === "" ? null : Number(posisi.kelancaranTerakhir),
        }),
      });
      setPesan("Posisi santri diperbarui.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan posisi");
    }
  }

  if (!santriAktif) {
    return (
      <Card>
        <p className="text-lg text-gray-600">Belum ada santri. Tambahkan santri dulu di tab Santri.</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle>Progres Santri</SectionTitle>
        <Pesan teks={pesan} />
        <Pesan teks={error} jenis="error" />
        <div className="mb-4">
          <Field label="Pilih santri">
            <select className={inputCls} value={santriAktif.id} onChange={(e) => setSantriId(Number(e.target.value))}>
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>{s.nama}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mb-4 rounded-xl bg-brand-50 p-4 text-lg">
          <p className="text-2xl font-bold">{santriAktif.nama}</p>
          <p>{labelJilid(santriAktif.jilidSaatIni)} · halaman buku {santriAktif.bukuHalaman}</p>
          <p>Peraga hal. {santriAktif.peragaHalaman} · Hatam peraga: {santriAktif.hatamPeraga}×</p>
          <p>
            % kelancaran terakhir:{" "}
            {santriAktif.kelancaranTerakhir !== null ? `${santriAktif.kelancaranTerakhir}%` : "belum ada"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Buku halaman">
            <input type="number" min={1} className={inputCls} value={posisi.bukuHalaman} onChange={(e) => setPosisi((p) => ({ ...p, bukuHalaman: Number(e.target.value) }))} />
          </Field>
          <Field label="Peraga halaman">
            <input type="number" min={1} className={inputCls} value={posisi.peragaHalaman} onChange={(e) => setPosisi((p) => ({ ...p, peragaHalaman: Number(e.target.value) }))} />
          </Field>
          <Field label="Hatam peraga (kali)">
            <input type="number" min={0} className={inputCls} value={posisi.hatamPeraga} onChange={(e) => setPosisi((p) => ({ ...p, hatamPeraga: Number(e.target.value) }))} />
          </Field>
          <Field label="% kelancaran terakhir">
            <input type="number" min={0} max={100} className={inputCls} value={posisi.kelancaranTerakhir} onChange={(e) => setPosisi((p) => ({ ...p, kelancaranTerakhir: e.target.value }))} />
          </Field>
        </div>
        <div className="mt-4">
          <Btn onClick={simpanPosisi}>Simpan Posisi</Btn>
        </div>
      </Card>

      <Card>
        <SectionTitle>Penilaian Harian — Lanjut / Ulang Halaman</SectionTitle>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tanggal">
              <input type="date" className={inputCls} value={form.tanggal} onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))} />
            </Field>
            <Field label="Halaman yang dinilai">
              <input type="number" min={1} className={inputCls} value={form.halaman} onChange={(e) => setForm((f) => ({ ...f, halaman: Number(e.target.value) }))} />
            </Field>
          </div>
          <Field label="Keputusan">
            <select className={inputCls} value={form.keputusan} onChange={(e) => setForm((f) => ({ ...f, keputusan: e.target.value }))}>
              <option value="lanjut">Lanjut halaman</option>
              <option value="ulang">Ulang halaman</option>
            </select>
          </Field>
          <Field label="Catatan">
            <textarea className={inputCls} rows={2} value={form.catatan} onChange={(e) => setForm((f) => ({ ...f, catatan: e.target.value }))} />
          </Field>
          <Btn onClick={simpanPenilaian}>Simpan Penilaian</Btn>
        </div>
        <h3 className="mb-2 mt-6 text-xl font-bold">Riwayat penilaian</h3>
        {riwayat.length === 0 && <p className="text-gray-600">Belum ada penilaian harian.</p>}
        <ul className="space-y-2">
          {riwayat.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 px-4 py-3">
              <span className="text-lg">
                {formatTanggal(r.tanggal)} · {labelJilid(r.jilid)} hal. {r.halaman}
                {r.catatan ? <span className="block text-sm text-gray-500">{r.catatan}</span> : null}
              </span>
              <span className={`rounded-full px-3 py-1 text-base font-semibold ${warnaKeputusan(r.keputusan)}`}>
                {labelKeputusan(r.keputusan)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/* ============================ TAB MUNAQOSYAH ============================ */

const PENGURANGAN_FIELDS = [
  { key: "fashohahHuruf", label: "Fashohah — Muro'atul Huruf wal Harokat", bidang: "fashohah" },
  { key: "fashohahKalimat", label: "Fashohah — Muro'atul Kalimat wal Ayat", bidang: "fashohah" },
  { key: "fashohahWaqof", label: "Fashohah — Al-Waqfu wal Ibtida' (jilid 4–5)", bidang: "fashohah", minJilid: 4 },
  { key: "tajwidMakhorij", label: "Tajwid — Makhorijul Huruf", bidang: "tajwid" },
  { key: "tajwidSifat", label: "Tajwid — Sifatul Huruf", bidang: "tajwid" },
  { key: "tajwidAhkamHuruf", label: "Tajwid — Ahkamul Huruf (jilid 3–5)", bidang: "tajwid", minJilid: 3 },
  { key: "tajwidAhkamMad", label: "Tajwid — Ahkamul Mad wal Qoshr", bidang: "tajwid" },
] as const;

function TabMunaqosyah({
  santriList,
  refresh,
}: {
  santriList: Santri[];
  refresh: () => Promise<void>;
}) {
  const [santriId, setSantriId] = useState<number>(0);
  const [jilid, setJilid] = useState(1);
  const [tanggal, setTanggal] = useState(hariIni());
  const [munaqisy, setMunaqisy] = useState("");
  const [pengurangan, setPengurangan] = useState<Record<string, number>>({
    fashohahHuruf: 0,
    fashohahKalimat: 0,
    fashohahWaqof: 0,
    tajwidMakhorij: 0,
    tajwidSifat: 0,
    tajwidAhkamHuruf: 0,
    tajwidAhkamMad: 0,
  });
  const [suaraLagu, setSuaraLagu] = useState(7);
  const [alasan, setAlasan] = useState("");
  const [pesan, setPesan] = useState("");
  const [error, setError] = useState("");
  const [riwayat, setRiwayat] = useState<Munaqosyah[]>([]);

  const santriAktif = santriList.find((s) => s.id === santriId) ?? santriList[0];

  useEffect(() => {
    if (santriAktif) setSantriId(santriAktif.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [santriList.length]);

  const muatRiwayat = useCallback(async (id: number) => {
    const d = await api<{ munaqosyah: Munaqosyah[] }>(`/api/munaqosyah?santriId=${id}`);
    setRiwayat(d.munaqosyah);
  }, []);

  useEffect(() => {
    if (santriAktif) muatRiwayat(santriAktif.id).catch(() => undefined);
  }, [santriAktif, muatRiwayat]);

  const preview = hitungMunaqosyah(jilid, {
    fashohahHuruf: pengurangan.fashohahHuruf,
    fashohahKalimat: pengurangan.fashohahKalimat,
    fashohahWaqof: pengurangan.fashohahWaqof,
    tajwidMakhorij: pengurangan.tajwidMakhorij,
    tajwidSifat: pengurangan.tajwidSifat,
    tajwidAhkamHuruf: pengurangan.tajwidAhkamHuruf,
    tajwidAhkamMad: pengurangan.tajwidAhkamMad,
    suaraLagu,
  });
  const standar = STANDAR_MUNAQOSYAH[jilid];

  async function simpan() {
    if (!santriAktif) return;
    setPesan("");
    setError("");
    try {
      const hasil = await api<Munaqosyah>("/api/munaqosyah", {
        method: "POST",
        body: JSON.stringify({
          santriId: santriAktif.id,
          jilid,
          tanggal,
          munaqisy,
          ...pengurangan,
          suaraLagu: standar.suaraLagu ? suaraLagu : 0,
          alasanKesalahan: alasan,
        }),
      });
      setPesan(
        `Munaqosyah tersimpan — keputusan: ${LABEL_KEPUTUSAN[hasil.keputusan as "naik" | "perbaikan" | "mengulang"]}${
          hasil.keputusan === "naik" ? `. ${santriAktif.nama} naik ke ${labelJilid(jilid + 1)}.` : ""
        }`,
      );
      setAlasan("");
      await refresh();
      await muatRiwayat(santriAktif.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan munaqosyah");
    }
  }

  if (!santriAktif) {
    return (
      <Card>
        <p className="text-lg text-gray-600">Belum ada santri. Tambahkan santri dulu di tab Santri.</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <SectionTitle>Munaqosyah Kenaikan Jilid</SectionTitle>
        <Pesan teks={pesan} />
        <Pesan teks={error} jenis="error" />
        <div className="grid gap-4">
          <Field label="Santri">
            <select className={inputCls} value={santriAktif.id} onChange={(e) => setSantriId(Number(e.target.value))}>
              {santriList.map((s) => (
                <option key={s.id} value={s.id}>{s.nama} — {labelJilid(s.jilidSaatIni)}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Jilid yang diuji">
              <select className={inputCls} value={jilid} onChange={(e) => setJilid(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((j) => (
                  <option key={j} value={j}>Jilid {j}</option>
                ))}
              </select>
            </Field>
            <Field label="Tanggal">
              <input type="date" className={inputCls} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
            </Field>
          </div>
          <Field label="Nama munaqisy">
            <input className={inputCls} value={munaqisy} onChange={(e) => setMunaqisy(e.target.value)} placeholder="Nama penguji" />
          </Field>

          <p className="text-base font-semibold text-gray-700">
            Pengurangan nilai per sub-bidang (−1 / −2 / −3 per kesalahan):
            salah lalu bisa membetulkan setelah disuruh mengulang = −1;
            setelah ditunjukkan tanpa dicontohkan = −2;
            tidak bisa membetulkan setelah ditunjukkan = −3.
          </p>
          {PENGURANGAN_FIELDS.map((f) => {
            const nonaktif = "minJilid" in f && jilid < (f as { minJilid: number }).minJilid;
            return (
              <Field key={f.key} label={f.label}>
                <input
                  type="number"
                  min={0}
                  className={inputCls}
                  disabled={nonaktif}
                  value={nonaktif ? 0 : pengurangan[f.key]}
                  onChange={(e) =>
                    setPengurangan((p) => ({ ...p, [f.key]: Math.max(0, Number(e.target.value) || 0) }))
                  }
                />
              </Field>
            );
          })}

          {standar.suaraLagu && (
            <Field label="Suara & Lagu — nilai langsung (5–7)" hint="3 nada + lantang = 7; tanpa lagu Rost + rendah = 5.">
              <select className={inputCls} value={suaraLagu} onChange={(e) => setSuaraLagu(Number(e.target.value))}>
                <option value={7}>7 — 3 nada, lantang</option>
                <option value={6}>6</option>
                <option value={5}>5 — tanpa lagu Rost, rendah</option>
              </select>
            </Field>
          )}

          <Field label="Alasan kesalahan (WAJIB diisi)" hint="Tulis alasan setiap kesalahan — munaqisy harus menulis alasan kesalahan.">
            <textarea
              className={inputCls}
              rows={3}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Contoh: makhraj huruf ... sering tertukar dengan ..., mad ... dibaca pendek ..."
            />
          </Field>

          <div className="rounded-xl bg-gray-50 p-4 text-lg">
            <p className="font-bold">Hitungan otomatis (pratinjau)</p>
            <p>
              Fashohah: {preview.totalFashohah} / maks {standar.fashohah.maks} (min {standar.fashohah.min}){" "}
              {preview.lulusFashohah ? "✓" : "✗"}
            </p>
            <p>
              Tajwid: {preview.totalTajwid} / maks {standar.tajwid.maks} (min {standar.tajwid.min}){" "}
              {preview.lulusTajwid ? "✓" : "✗"}
            </p>
            {standar.suaraLagu && (
              <p>
                Suara & Lagu: {preview.totalSuaraLagu} / maks {standar.suaraLagu.maks} (min {standar.suaraLagu.min}){" "}
                {preview.lulusSuaraLagu ? "✓" : "✗"}
              </p>
            )}
            <p className="mt-2 font-bold">
              Keputusan:{" "}
              <span className={`rounded-full px-3 py-1 ${warnaKeputusan(preview.keputusan)}`}>
                {LABEL_KEPUTUSAN[preview.keputusan]}
              </span>
            </p>
          </div>

          <Btn onClick={simpan}>Simpan Munaqosyah</Btn>
        </div>
      </Card>

      <Card>
        <SectionTitle>Riwayat Munaqosyah — {santriAktif.nama}</SectionTitle>
        {riwayat.length === 0 && <p className="text-gray-600">Belum ada munaqosyah untuk santri ini.</p>}
        <ul className="space-y-3">
          {riwayat.map((m) => (
            <li key={m.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-bold">
                  Jilid {m.jilid} · {formatTanggal(m.tanggal)}
                </p>
                <span className={`rounded-full px-3 py-1 text-base font-semibold ${warnaKeputusan(m.keputusan)}`}>
                  {labelKeputusan(m.keputusan)}
                </span>
              </div>
              <p className="text-gray-700">
                Fashohah {m.totalFashohah} · Tajwid {m.totalTajwid}
                {m.totalSuaraLagu > 0 ? ` · Suara & Lagu ${m.totalSuaraLagu}` : ""}
              </p>
              <p className="text-gray-700">Munaqisy: {m.munaqisy || "—"}</p>
              <p className="mt-1 text-gray-700">
                <span className="font-semibold">Alasan kesalahan:</span> {m.alasanKesalahan}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/* ============================ TAB MATERI ============================ */

function TabMateri() {
  const [jilid, setJilid] = useState("1");
  const [pokok, setPokok] = useState<KurikulumRow[]>([]);
  const [rost, setRost] = useState<KurikulumRow[]>([]);
  const [rencanaPaud, setRencanaPaud] = useState<Rencana[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState(false);
  const [cobaLagi, setCobaLagi] = useState(0);

  // Materi dimuat dari server. Kalau gagal (mis. database baru bangun setelah
  // idle), coba otomatis sekali lagi setelah 4 detik, lalu tampilkan tombol
  // "Muat ulang" — jangan diam-diam menampilkan tabel kosong.
  useEffect(() => {
    let batal = false;
    setMemuat(true);
    setGagal(false);
    const muat = async (ke: number): Promise<void> => {
      try {
        const [dPokok, dRost, dPaud] = await Promise.all([
          api<{ kurikulum: KurikulumRow[] }>(
            `/api/kurikulum?jilid=${jilid}&kategori=pokok_bahasan`,
          ),
          api<{ kurikulum: KurikulumRow[] }>("/api/kurikulum?kategori=rost"),
          api<{ rencana: Rencana[] }>("/api/rencana?jalur=paud"),
        ]);
        if (batal) return;
        setPokok(dPokok.kurikulum);
        setRost(dRost.kurikulum);
        setRencanaPaud(dPaud.rencana);
        setMemuat(false);
      } catch {
        if (batal) return;
        if (ke < 2) {
          await new Promise((r) => setTimeout(r, 4000));
          if (!batal) await muat(ke + 1);
        } else {
          setPokok([]);
          setGagal(true);
          setMemuat(false);
        }
      }
    };
    muat(1);
    return () => {
      batal = true;
    };
  }, [jilid, cobaLagi]);

  return (
    <div className="grid gap-6">
      <Card>
        <SectionTitle>Modul Materi & Lagu</SectionTitle>
        <div className="mb-4 max-w-xs">
          <Field label="Pilih jilid">
            <select className={inputCls} value={jilid} onChange={(e) => setJilid(e.target.value)}>
              {["1", "2", "3", "4", "5", "6"].map((j) => (
                <option key={j} value={j}>Jilid {j}</option>
              ))}
            </select>
          </Field>
        </div>
        <h3 className="mb-2 text-xl font-bold">Pokok bahasan Jilid {jilid}</h3>
        <p className="mb-3 text-lg text-gray-600">
          Cara menyampaikan: {CARA_MENYAMPAIKAN[jilid]}
        </p>
        {memuat ? (
          <p className="mb-3 text-lg text-gray-600">Memuat materi...</p>
        ) : gagal ? (
          <div className="mb-3 rounded-xl bg-amber-50 px-4 py-3">
            <p className="text-lg text-gray-700">
              Materi belum berhasil dimuat. Ketuk tombol di bawah untuk mencoba
              lagi.
            </p>
            <button
              type="button"
              onClick={() => setCobaLagi((n) => n + 1)}
              className="mt-3 rounded-xl bg-brand-600 px-4 py-3 text-lg font-semibold text-white"
            >
              Muat ulang
            </button>
          </div>
        ) : jilid === "6" ? (
          <p className="mb-3 text-lg text-gray-700">
            Jilid 6 tidak punya pokok bahasan sendiri — santri membaca Al-Qur'an
            langsung (mushaf pojok standar), dimulai dari juz 1 dan juz-juz
            pendek, lalu masuk kelompok tadarus per juz.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-lg">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="py-2 pr-2">Pokok bahasan</th>
                  <th className="py-2">Halaman buku</th>
                </tr>
              </thead>
              <tbody>
                {pokok.map((p) => (
                  <tr key={p.id} className="border-b align-top">
                    <td className="py-2 pr-2">{p.topik}</td>
                    <td className="py-2">hal. {p.halaman}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className="mb-2 mt-6 text-xl font-bold">Target penguasaan</h3>
        <ul className="list-disc space-y-1 pl-6 text-lg text-gray-700">
          {TARGET_PENGUASAAN.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle>Latihan Umum Jilid {jilid}</SectionTitle>
        <p className="mb-3 text-lg text-gray-600">
          Latihan umum — bukan salinan isi buku Tilawati. Buku fisik tetap jadi
          pegangan utama; santri latihan di rumah dengan fitur rekam suara, guru
          memberi catatan lanjut/ulang. Satu sesi idealnya 10–15 menit, tartil,
          dengan lagu Rost.
        </p>
        <p className="mb-4 text-lg text-gray-700">
          <span className="font-bold">Tujuan:</span> {LATIHAN_UMUM[jilid].tujuan}
        </p>
        <div className="space-y-4">
          {LATIHAN_UMUM[jilid].latihan.map((l) => (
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
          {LATIHAN_UMUM[jilid].seringSalah.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <h3 className="mb-2 mt-6 text-xl font-bold">Cek siap munaqosyah</h3>
        <p className="text-lg text-gray-700">{LATIHAN_UMUM[jilid].cekSiap}</p>
      </Card>

      <Card>
        <SectionTitle>Rumus Lagu Rost</SectionTitle>
        <p className="mb-3 text-lg text-gray-600">
          Lagu Rost memakai 3 nada: datar, naik, turun.
        </p>
        {memuat ? (
          <p className="mb-3 text-lg text-gray-600">Memuat materi...</p>
        ) : (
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
                  <tr key={r.id} className="border-b align-top">
                    <td className="py-2 pr-2 font-semibold">{r.topik}</td>
                    <td className="py-2">{r.keterangan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className="mb-2 mt-6 text-xl font-bold">Manfaat menggunakan lagu</h3>
        <ul className="list-disc space-y-1 pl-6 text-lg text-gray-700">
          {TENTANG_ROST.manfaat.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <h3 className="mb-2 mt-4 text-xl font-bold">Mengapa lagu Rost</h3>
        <ul className="list-disc space-y-1 pl-6 text-lg text-gray-700">
          {TENTANG_ROST.mengapaRost.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-4 text-lg text-gray-600">
          Rumus lengkap juga tersedia di <code>src/lib/tilawati.ts</code> (RUMUS_ROST).
        </p>
      </Card>

      <Card>
        <SectionTitle>PAUD — Struktur & Huruf per Pertemuan</SectionTitle>
        <h3 className="mb-2 text-xl font-bold">Struktur kegiatan 45 menit</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-lg">
            <thead>
              <tr className="border-b text-gray-600">
                <th className="py-2 pr-2">Kegiatan</th>
                <th className="py-2 pr-2">Waktu</th>
                <th className="py-2">Cara</th>
              </tr>
            </thead>
            <tbody>
              {STRUKTUR_PAUD_45_MENIT.map((s) => (
                <tr key={s.kegiatan} className="border-b">
                  <td className="py-2 pr-2 font-semibold">{s.kegiatan}</td>
                  <td className="py-2 pr-2">{s.menit} menit</td>
                  <td className="py-2">{s.cara}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
        <h3 className="mb-2 mt-6 text-xl font-bold">Nyanyian huruf per pertemuan (1–40)</h3>
        <p className="mb-3 text-lg text-gray-600">
          Pertemuan 1–20: nyanyian “ini bunyinya…” 4 nada (datar–naik–turun–turun).
          Pertemuan 21–30: latihan pengucapan 2 huruf dengan nyanyian yang sama.
          Pertemuan 31–40: 2 huruf dengan lagu Rost 3 nada (datar–naik–turun).
        </p>
        {memuat ? (
          <p className="mb-3 text-lg text-gray-600">Memuat materi...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-lg">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="py-2 pr-2">Ke-</th>
                  <th className="py-2 pr-2">Huruf</th>
                  <th className="py-2">Peraga / buku</th>
                </tr>
              </thead>
              <tbody>
                {rencanaPaud.map((r) => (
                  <tr key={r.id} className="border-b align-top">
                    <td className="py-2 pr-2 font-semibold">{r.nomor}</td>
                    <td className="py-2 pr-2">{r.hurufPaud}</td>
                    <td className="py-2">Peraga hal. {r.peragaHal} · Buku hal. {r.bukuHal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ============================ TAB REKAMAN (GURU) ============================ */

function TabRekaman({ santriList }: { santriList: Santri[] }) {
  const [rekamanList, setRekamanList] = useState<Rekaman[]>([]);
  const [catatan, setCatatan] = useState<Record<number, string>>({});
  const [keputusan, setKeputusan] = useState<Record<number, string>>({});
  const [pesan, setPesan] = useState("");

  const namaSantri = useCallback(
    (id: number) => santriList.find((s) => s.id === id)?.nama ?? `Santri #${id}`,
    [santriList],
  );

  const muat = useCallback(async () => {
    const d = await api<{ rekaman: Rekaman[] }>("/api/rekaman");
    setRekamanList(d.rekaman);
    const c: Record<number, string> = {};
    const k: Record<number, string> = {};
    for (const r of d.rekaman) {
      c[r.id] = r.catatanGuru;
      k[r.id] = r.keputusan ?? "";
    }
    setCatatan(c);
    setKeputusan(k);
  }, []);

  useEffect(() => {
    muat().catch(() => undefined);
  }, [muat]);

  async function simpan(r: Rekaman) {
    await api(`/api/rekaman/${r.id}`, {
      method: "PUT",
      body: JSON.stringify({
        catatanGuru: catatan[r.id] ?? "",
        keputusan: keputusan[r.id] ?? "",
      }),
    });
    setPesan(`Catatan untuk rekaman ${namaSantri(r.santriId)} tersimpan.`);
    await muat();
  }

  function formatDurasi(detik: number): string {
    const m = Math.floor(detik / 60);
    const s = detik % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  return (
    <Card>
      <SectionTitle>Rekaman Santri</SectionTitle>
      <Pesan teks={pesan} />
      {rekamanList.length === 0 && (
        <p className="text-lg text-gray-600">
          Belum ada rekaman yang dikirim santri. Rekaman hanya didengarkan dan
          diberi catatan oleh guru — tidak dinilai otomatis.
        </p>
      )}
      <ul className="space-y-4">
        {rekamanList.map((r) => (
          <li key={r.id} className="rounded-xl border border-gray-200 p-4">
            <p className="text-lg font-bold">{namaSantri(r.santriId)}</p>
            <p className="text-gray-600">
              {labelJilid(r.jilid)} hal. {r.halaman} · {formatDurasi(r.durasiDetik)} ·{" "}
              {new Date(r.createdAt).toLocaleDateString("id-ID")}
              {r.keputusan ? (
                <span className={`ml-2 rounded-full px-3 py-1 text-base font-semibold ${warnaKeputusan(r.keputusan)}`}>
                  {labelKeputusan(r.keputusan)}
                </span>
              ) : null}
            </p>
            <audio
              className="mt-3 w-full"
              controls
              src={`data:${r.mimeType};base64,${r.audioBase64}`}
            />
            <div className="mt-3 grid gap-3">
              <Field label="Catatan guru">
                <textarea
                  className={inputCls}
                  rows={2}
                  value={catatan[r.id] ?? ""}
                  onChange={(e) => setCatatan((c) => ({ ...c, [r.id]: e.target.value }))}
                  placeholder="Apa yang perlu diperbaiki santri?"
                />
              </Field>
              <div className="flex flex-wrap items-end gap-3">
                <Field label="Keputusan">
                  <select
                    className={inputCls}
                    value={keputusan[r.id] ?? ""}
                    onChange={(e) => setKeputusan((k) => ({ ...k, [r.id]: e.target.value }))}
                  >
                    <option value="">Belum dinilai</option>
                    <option value="lanjut">Lanjut</option>
                    <option value="ulang">Ulang</option>
                  </select>
                </Field>
                <Btn onClick={() => simpan(r)}>Simpan Catatan</Btn>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ============================ TAB REKAP ============================ */

function TabRekap() {
  const [rekap, setRekap] = useState<RekapData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<RekapData>("/api/rekap")
      .then(setRekap)
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat rekap"));
  }, []);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <SectionTitle>Rekap Siap Cetak</SectionTitle>
        <Btn onClick={() => window.print()}>Cetak Rekap</Btn>
      </div>
      <Pesan teks={error} jenis="error" />
      {!rekap && !error && <p className="text-lg text-gray-600">Memuat rekap…</p>}
      {rekap && (
        <div className="print-area grid gap-6">
          <Card>
            <h3 className="mb-3 text-xl font-bold">Santri Siap Munaqosyah</h3>
            <p className="mb-3 text-gray-600">
              Santri yang bukunya sudah halaman 44 (akhir buku Tilawati 1–5) dan
              belum naik jilid.
            </p>
            {rekap.siapMunaqosyah.length === 0 && (
              <p className="text-lg text-gray-600">Belum ada santri yang siap munaqosyah.</p>
            )}
            {rekap.siapMunaqosyah.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-lg">
                  <thead>
                    <tr className="border-b text-gray-600">
                      <th className="py-2 pr-2">Nama</th>
                      <th className="py-2 pr-2">Kelas</th>
                      <th className="py-2 pr-2">Jilid</th>
                      <th className="py-2 pr-2">Buku hal.</th>
                      <th className="py-2 pr-2">Hatam peraga</th>
                      <th className="py-2">Kelancaran</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rekap.siapMunaqosyah.map((s) => (
                      <tr key={s.id} className="border-b">
                        <td className="py-2 pr-2 font-semibold">{s.nama}</td>
                        <td className="py-2 pr-2">{s.kelompok || "—"}</td>
                        <td className="py-2 pr-2">{labelJilid(s.jilidSaatIni)}</td>
                        <td className="py-2 pr-2">{s.bukuHalaman}</td>
                        <td className="py-2 pr-2">{s.hatamPeraga}×</td>
                        <td className="py-2">{s.kelancaranTerakhir !== null ? `${s.kelancaranTerakhir}%` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {Object.entries(rekap.perKelas).map(([kelas, daftar]) => (
            <Card key={kelas}>
              <h3 className="mb-3 text-xl font-bold">Kelas: {kelas}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-lg">
                  <thead>
                    <tr className="border-b text-gray-600">
                      <th className="py-2 pr-2">Nama</th>
                      <th className="py-2 pr-2">Jilid</th>
                      <th className="py-2 pr-2">Buku hal.</th>
                      <th className="py-2 pr-2">Hatam</th>
                      <th className="py-2 pr-2">Kelancaran</th>
                      <th className="py-2">Munaqosyah terakhir</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftar.map((s) => (
                      <tr key={s.id} className="border-b align-top">
                        <td className="py-2 pr-2 font-semibold">{s.nama}</td>
                        <td className="py-2 pr-2">{labelJilid(s.jilidSaatIni)}</td>
                        <td className="py-2 pr-2">{s.bukuHalaman}</td>
                        <td className="py-2 pr-2">{s.hatamPeraga}×</td>
                        <td className="py-2 pr-2">{s.kelancaranTerakhir !== null ? `${s.kelancaranTerakhir}%` : "—"}</td>
                        <td className="py-2">
                          {s.munaqosyahTerakhir ? (
                            <span>
                              Jilid {s.munaqosyahTerakhir.jilid} · {formatTanggal(s.munaqosyahTerakhir.tanggal)} ·{" "}
                              F {s.munaqosyahTerakhir.totalFashohah} · T {s.munaqosyahTerakhir.totalTajwid}
                              {s.munaqosyahTerakhir.totalSuaraLagu > 0
                                ? ` · S&L ${s.munaqosyahTerakhir.totalSuaraLagu}`
                                : ""}{" "}
                              ·{" "}
                              <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${warnaKeputusan(s.munaqosyahTerakhir.keputusan)}`}>
                                {labelKeputusan(s.munaqosyahTerakhir.keputusan)}
                              </span>
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
