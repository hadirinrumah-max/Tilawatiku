import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TilawatiKu — Aplikasi Guru Ngaji Metode Tilawati",
  description:
    "Kelola santri, jurnal pertemuan, absensi, progres, munaqosyah kenaikan jilid, materi & lagu Rost, rekaman suara, dan rekap siap cetak.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-emerald-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
