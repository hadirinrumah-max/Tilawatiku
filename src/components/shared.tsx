"use client";

import type { ReactNode } from "react";

/* ---------- Tipe data (sesuai kontrak API) ---------- */

export interface Guru {
  id: number;
  nama: string;
  noHp: string;
}

export interface Santri {
  id: number;
  nama: string;
  jenisKelamin: string;
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  kota: string;
  noTelpWali: string;
  jilidSaatIni: string;
  kelompok: string;
  guruId: number | null;
  bukuHalaman: number;
  peragaHalaman: number;
  hatamPeraga: number;
  kelancaranTerakhir: number | null;
  createdAt: string;
}

export interface Rencana {
  id: number;
  jalur: string;
  nomor: number;
  peragaHal: string;
  bukuHal: string;
  persenTarget: number | null;
  penanda: string;
  hurufPaud: string;
}

export interface Pertemuan {
  id: number;
  tanggal: string;
  nomorPertemuan: number;
  jalur: string;
  peragaHalAktual: string;
  bukuHalAktual: string;
  persenKelancaran: number | null;
  catatan: string;
  guruId: number | null;
  createdAt: string;
}

export interface AbsensiRow {
  id: number;
  pertemuanId: number;
  santriId: number;
  status: string;
  keterangan: string;
}

export interface Penilaian {
  id: number;
  santriId: number;
  tanggal: string;
  jilid: string;
  halaman: number;
  keputusan: string;
  catatan: string;
  createdAt: string;
}

export interface Munaqosyah {
  id: number;
  santriId: number;
  jilid: number;
  tanggal: string;
  munaqisy: string;
  fashohahHuruf: number;
  fashohahKalimat: number;
  fashohahWaqof: number;
  tajwidMakhorij: number;
  tajwidSifat: number;
  tajwidAhkamHuruf: number;
  tajwidAhkamMad: number;
  suaraLagu: number;
  totalFashohah: number;
  totalTajwid: number;
  totalSuaraLagu: number;
  keputusan: string;
  alasanKesalahan: string;
  createdAt: string;
}

export interface Rekaman {
  id: number;
  santriId: number;
  jilid: string;
  halaman: number;
  audioBase64: string;
  mimeType: string;
  durasiDetik: number;
  catatanGuru: string;
  keputusan: string | null;
  createdAt: string;
}

export interface KurikulumRow {
  id: number;
  jilid: string;
  kategori: string;
  topik: string;
  halaman: string;
  urutan: number;
  keterangan: string;
}

export interface RekapData {
  perKelas: Record<
    string,
    Array<{
      id: number;
      nama: string;
      jilidSaatIni: string;
      bukuHalaman: number;
      hatamPeraga: number;
      kelancaranTerakhir: number | null;
      munaqosyahTerakhir: {
        jilid: number;
        tanggal: string;
        totalFashohah: number;
        totalTajwid: number;
        totalSuaraLagu: number;
        keputusan: string;
      } | null;
    }>
  >;
  siapMunaqosyah: Array<{
    id: number;
    nama: string;
    kelompok: string;
    jilidSaatIni: string;
    bukuHalaman: number;
    hatamPeraga: number;
    kelancaranTerakhir: number | null;
  }>;
}

/* ---------- Helper API ---------- */

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(typeof data.error === "string" ? data.error : "Terjadi kesalahan");
  }
  return data as T;
}

export function hariIni(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatTanggal(iso: string): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function labelJilid(jilid: string | number): string {
  return String(jilid) === "PAUD" ? "PAUD" : `Jilid ${jilid}`;
}

export function labelKeputusan(k: string): string {
  if (k === "naik") return "Naik";
  if (k === "perbaikan") return "Perbaikan";
  if (k === "mengulang") return "Mengulang";
  if (k === "lanjut") return "Lanjut";
  if (k === "ulang") return "Ulang";
  return k;
}

export function warnaKeputusan(k: string): string {
  if (k === "naik" || k === "lanjut")
    return "bg-green-100 text-green-800";
  if (k === "perbaikan") return "bg-yellow-100 text-yellow-800";
  if (k === "mengulang" || k === "ulang") return "bg-red-100 text-red-800";
  return "bg-gray-100 text-gray-800";
}

/* ---------- Atom UI (huruf & tombol besar, ramah guru & anak) ---------- */

export function Btn({
  children,
  onClick,
  kind = "primary",
  type = "button",
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: "primary" | "secondary" | "danger" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-5 py-3 text-lg font-semibold transition disabled:opacity-50";
  const kinds: Record<string, string> = {
    primary: "bg-brand-600 text-white hover:bg-brand-700",
    secondary: "bg-white text-gray-800 border-2 border-gray-300 hover:bg-gray-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "bg-transparent text-brand-700 hover:bg-brand-50",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${kinds[kind]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 ${className}`}>
      {children}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-base font-semibold text-gray-700">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-sm text-gray-500">{hint}</span> : null}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border-2 border-gray-300 bg-white px-4 py-3 text-lg outline-none focus:border-brand-600";

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-4 text-2xl font-bold text-gray-900">{children}</h2>;
}

export function Pesan({
  teks,
  jenis = "ok",
}: {
  teks: string;
  jenis?: "ok" | "error";
}) {
  if (!teks) return null;
  return (
    <div
      className={`mb-4 rounded-xl px-4 py-3 text-lg font-semibold ${
        jenis === "ok" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
      }`}
    >
      {teks}
    </div>
  );
}
