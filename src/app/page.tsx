"use client";

import { useEffect, useState } from "react";
import GuruApp from "@/components/GuruApp";
import SantriApp from "@/components/SantriApp";
import {
  api,
  Btn,
  Card,
  Field,
  inputCls,
  labelJilid,
  Pesan,
  type Guru,
  type Santri,
} from "@/components/shared";

const LS_GURU = "tilawatiku-guru";
const LS_SANTRI = "tilawatiku-santri";

type Sesi =
  | { peran: "guru"; guru: Guru }
  | { peran: "santri"; santri: Santri }
  | null;

function bacaSesi(): Sesi {
  try {
    const g = localStorage.getItem(LS_GURU);
    if (g) return { peran: "guru", guru: JSON.parse(g) as Guru };
    const s = localStorage.getItem(LS_SANTRI);
    if (s) return { peran: "santri", santri: JSON.parse(s) as Santri };
  } catch {
    // abaikan sesi rusak
  }
  return null;
}

export default function Home() {
  const [sesi, setSesi] = useState<Sesi>(null);
  const [siap, setSiap] = useState(false);
  const [mode, setMode] = useState<"pilih" | "guru" | "santri" | "daftar-guru">("pilih");

  useEffect(() => {
    setSesi(bacaSesi());
    setSiap(true);
  }, []);

  function keluar() {
    localStorage.removeItem(LS_GURU);
    localStorage.removeItem(LS_SANTRI);
    setSesi(null);
    setMode("pilih");
  }

  if (!siap) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-center text-xl text-gray-600">Memuat TilawatiKu…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 print:max-w-none">
      <header className="mb-6 text-center print:hidden">
        <h1 className="text-4xl font-extrabold text-brand-700">TilawatiKu</h1>
        <p className="mt-1 text-lg text-gray-600">
          Aplikasi pendamping guru ngaji Metode Tilawati
        </p>
      </header>

      {sesi?.peran === "guru" && <GuruApp guru={sesi.guru} onKeluar={keluar} />}
      {sesi?.peran === "santri" && <SantriApp santri={sesi.santri} onKeluar={keluar} />}

      {!sesi && mode === "pilih" && (
        <Card className="mx-auto max-w-2xl text-center">
          <h2 className="mb-6 text-2xl font-bold">Siapa yang memakai aplikasi?</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              onClick={() => setMode("guru")}
              className="rounded-2xl bg-brand-600 px-6 py-10 text-white hover:bg-brand-700"
            >
              <span className="block text-5xl">👨‍🏫</span>
              <span className="mt-3 block text-3xl font-bold">Saya Guru</span>
              <span className="mt-1 block text-lg opacity-90">Masuk dengan nomor HP + PIN</span>
            </button>
            <button
              onClick={() => setMode("santri")}
              className="rounded-2xl bg-amber-500 px-6 py-10 text-white hover:bg-amber-600"
            >
              <span className="block text-5xl">🧒</span>
              <span className="mt-3 block text-3xl font-bold">Saya Santri</span>
              <span className="mt-1 block text-lg opacity-90">Pilih nama + PIN 4 digit</span>
            </button>
          </div>
          <p className="mt-6 text-gray-600">
            Satu perangkat dipakai bergantian — tombol “Ganti Peran / Keluar” selalu tersedia di tiap layar.
          </p>
        </Card>
      )}

      {!sesi && mode === "guru" && (
        <LoginGuru
          onMasuk={(g) => {
            localStorage.setItem(LS_GURU, JSON.stringify(g));
            setSesi({ peran: "guru", guru: g });
          }}
          onKembali={() => setMode("pilih")}
          onDaftar={() => setMode("daftar-guru")}
        />
      )}

      {!sesi && mode === "daftar-guru" && (
        <DaftarGuru
          onSelesai={(g) => {
            localStorage.setItem(LS_GURU, JSON.stringify(g));
            setSesi({ peran: "guru", guru: g });
          }}
          onKembali={() => setMode("guru")}
        />
      )}

      {!sesi && mode === "santri" && (
        <LoginSantri
          onMasuk={(s) => {
            localStorage.setItem(LS_SANTRI, JSON.stringify(s));
            setSesi({ peran: "santri", santri: s });
          }}
          onKembali={() => setMode("pilih")}
        />
      )}
    </main>
  );
}

/* ------------------------- LOGIN GURU ------------------------- */

function LoginGuru({
  onMasuk,
  onKembali,
  onDaftar,
}: {
  onMasuk: (g: Guru) => void;
  onKembali: () => void;
  onDaftar: () => void;
}) {
  const [noHp, setNoHp] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function masuk() {
    setError("");
    setSibuk(true);
    try {
      const g = await api<Guru>("/api/guru/login", {
        method: "POST",
        body: JSON.stringify({ noHp, pin }),
      });
      onMasuk(g);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal masuk");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <h2 className="mb-4 text-2xl font-bold">Masuk sebagai Guru</h2>
      <Pesan teks={error} jenis="error" />
      <div className="grid gap-4">
        <Field label="Nomor HP">
          <input className={inputCls} inputMode="tel" value={noHp} onChange={(e) => setNoHp(e.target.value)} placeholder="mis. 081234567890" />
        </Field>
        <Field label="PIN (4–6 digit)">
          <input
            className={inputCls}
            inputMode="numeric"
            type="password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            placeholder="••••"
          />
        </Field>
        <Btn onClick={masuk} disabled={sibuk}>Masuk</Btn>
        <div className="flex justify-between">
          <Btn kind="ghost" onClick={onKembali}>← Kembali</Btn>
          <Btn kind="ghost" onClick={onDaftar}>Belum punya akun? Daftar guru baru</Btn>
        </div>
      </div>
    </Card>
  );
}

/* ------------------------- DAFTAR GURU ------------------------- */

function DaftarGuru({
  onSelesai,
  onKembali,
}: {
  onSelesai: (g: Guru) => void;
  onKembali: () => void;
}) {
  const [nama, setNama] = useState("");
  const [noHp, setNoHp] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function daftar() {
    setError("");
    setSibuk(true);
    try {
      const g = await api<Guru>("/api/guru", {
        method: "POST",
        body: JSON.stringify({ nama, noHp, pin }),
      });
      onSelesai(g);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mendaftar");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <h2 className="mb-4 text-2xl font-bold">Daftar Akun Guru</h2>
      <p className="mb-4 text-lg text-gray-600">
        Akun dibuat sekali saja. Setelah itu guru yang mendaftarkan santri dan membagikan PIN santri.
      </p>
      <Pesan teks={error} jenis="error" />
      <div className="grid gap-4">
        <Field label="Nama guru">
          <input className={inputCls} value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap" />
        </Field>
        <Field label="Nomor HP">
          <input className={inputCls} inputMode="tel" value={noHp} onChange={(e) => setNoHp(e.target.value)} placeholder="mis. 081234567890" />
        </Field>
        <Field label="PIN (4–6 digit angka)" hint="PIN disimpan sebagai hash, bukan teks biasa. Jangan bagikan ke orang lain.">
          <input
            className={inputCls}
            inputMode="numeric"
            type="password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            placeholder="••••"
          />
        </Field>
        <Btn onClick={daftar} disabled={sibuk}>Buat Akun Guru</Btn>
        <Btn kind="ghost" onClick={onKembali}>← Kembali ke masuk guru</Btn>
      </div>
    </Card>
  );
}

/* ------------------------- LOGIN SANTRI ------------------------- */

function LoginSantri({
  onMasuk,
  onKembali,
}: {
  onMasuk: (s: Santri) => void;
  onKembali: () => void;
}) {
  const [daftar, setDaftar] = useState<Santri[]>([]);
  const [santriId, setSantriId] = useState<number>(0);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [sibuk, setSibuk] = useState(false);

  useEffect(() => {
    api<{ santri: Santri[] }>("/api/santri")
      .then((d) => {
        setDaftar(d.santri);
        if (d.santri.length > 0) setSantriId(d.santri[0].id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat daftar santri"));
  }, []);

  const terpilih = daftar.find((s) => s.id === santriId);

  async function masuk() {
    if (!terpilih) return;
    setError("");
    setSibuk(true);
    try {
      const s = await api<Santri>(`/api/santri/${terpilih.id}/login`, {
        method: "POST",
        body: JSON.stringify({ pin }),
      });
      onMasuk(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal masuk");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <h2 className="mb-4 text-2xl font-bold">Masuk sebagai Santri</h2>
      <Pesan teks={error} jenis="error" />
      {daftar.length === 0 ? (
        <p className="text-lg text-gray-600">
          Belum ada santri yang terdaftar. Minta guru untuk mendaftarkanmu dulu.
        </p>
      ) : (
        <div className="grid gap-4">
          <Field label="Pilih namamu">
            <select className={inputCls} value={santriId} onChange={(e) => setSantriId(Number(e.target.value))}>
              {daftar.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} — {labelJilid(s.jilidSaatIni)}
                  {s.kelompok ? ` (${s.kelompok})` : ""}
                </option>
              ))}
            </select>
          </Field>
          <Field label="PIN 4 digit (dari guru)">
            <input
              className={inputCls}
              inputMode="numeric"
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
            />
          </Field>
          <Btn onClick={masuk} disabled={sibuk}>Masuk</Btn>
        </div>
      )}
      <div className="mt-4">
        <Btn kind="ghost" onClick={onKembali}>← Kembali</Btn>
      </div>
      <p className="mt-4 text-gray-600">Lupa PIN? Minta guru untuk mereset PIN-mu.</p>
    </Card>
  );
}
