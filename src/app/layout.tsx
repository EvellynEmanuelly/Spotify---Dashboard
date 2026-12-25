import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Análise do Spotify — Spotify Dashboard v2.0",
  description:
    "Dashboard de análise dos charts do Spotify (2017–2021): músicas, artistas, países, viral50, tendência e retrato atual, a partir da limpeza e agregação dos CSVs no notebook do projeto.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
