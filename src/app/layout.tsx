import type { Metadata } from "next";
import localFont from "next/font/local";
import { MASTHEAD } from "@/lib/issue";
import "./globals.css";

const eraDisplay = localFont({
  src: "../../public/fonts/AmbroiseFrancoisStd-Regular.woff2",
  variable: "--font-display",
  display: "swap",
});

const eraScript = localFont({
  src: "../../public/fonts/SloopScriptThree-Regular.woff2",
  variable: "--font-script",
  display: "swap",
});

// Body / UI / nav / stationery: Maison Neue Extended, the body font of era-publish.vercel.app
const maisonNeue = localFont({
  src: [
    { path: "../../public/fonts/MaisonNeueExt-Book.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/MaisonNeueExt-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${MASTHEAD} — Fashion Magazine`,
  description: `${MASTHEAD} Fashion Magazine. Issue 01 — The Season & The Power Issue.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${eraDisplay.variable} ${eraScript.variable} ${maisonNeue.variable}`}
    >
      <body className="font-body antialiased selection:bg-[#141414] selection:text-[#faf9f6]">
        {children}
      </body>
    </html>
  );
}
