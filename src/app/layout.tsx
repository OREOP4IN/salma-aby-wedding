import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";

const newIconCondensed = localFont({
  src: "../../font/new-icon-serif-condensed_fontlotbb33.otf",
  weight: "400",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const newIconSerif = localFont({
  src: "../../font/new-icon-serif_fontlotec05.otf",
  weight: "400",
  style: "normal",
  variable: "--font-serif-icon",
  display: "swap",
});

const newIconScript = localFont({
  src: "../../font/new-icon-script_fontlot26ec.otf",
  weight: "400",
  style: "normal",
  variable: "--font-script",
  display: "swap",
});

const sloopScript = localFont({
  src: "../../font/sloopscript.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-sloop",
  display: "swap",
});

const tenorSans = localFont({
  src: "../../font/TenorSans-Regular.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#223527",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: "Salma & Aby — 01.01.2027",
  description:
    "Undangan pernikahan Salma Amellia Nur'aini & Rayhan Aby Imtiyaz — Jumat, 1 Januari 2027 di Sanggar De Batavia, Jakarta Selatan.",
  openGraph: {
    title: "Undangan Pernikahan Salma & Aby",
    description: "Jumat, 1 Januari 2027 · Sanggar De Batavia, Jakarta Selatan",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newIconCondensed.variable} ${newIconSerif.variable} ${newIconScript.variable} ${sloopScript.variable} ${tenorSans.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
