import type { Metadata } from "next";
import localFont from "next/font/local";
import { Manrope } from "next/font/google";
import { MASTHEAD } from "@/lib/issue";
import "./globals.css";

const theMoonDisplay = localFont({
  src: "../../public/fonts/TheMoon-Regular.otf",
  variable: "--font-display",
  display: "swap",
});

const theMoonScript = localFont({
  src: "../../public/fonts/TheMoon-Script.otf",
  variable: "--font-script",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
      className={`${theMoonDisplay.variable} ${theMoonScript.variable} ${manrope.variable}`}
    >
      <body className="font-body antialiased selection:bg-[#141414] selection:text-[#faf9f6]">
        {children}
      </body>
    </html>
  );
}
