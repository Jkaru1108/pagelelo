import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pagelelo — Turn your notes into printable cards",
  description:
    "Create clean, structured, printable study cards instantly. A Canva-meets-Notion editor for beautiful A4 card sheets.",
  applicationName: "Pagelelo",
  openGraph: {
    title: "Pagelelo",
    description: "Turn your notes into printable cards.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="h-full bg-white text-ink antialiased">{children}</body>
    </html>
  );
}
