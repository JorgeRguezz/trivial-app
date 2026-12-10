import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trivial — Juego de preguntas",
  description:
    "Elige una categoría y un nivel, responde y pon a prueba lo que sabes. 900 preguntas en español.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
