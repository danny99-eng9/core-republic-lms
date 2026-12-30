import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BRAND_TAGLINE } from "@/lib/brand";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default:
      "CORE REPUBLIC — Helping Children Excel in School and Build Skills for the Future",
    template: "%s | CORE REPUBLIC",
  },
  description: `CORE REPUBLIC — ${BRAND_TAGLINE} Live online academic learning, African languages, exam preparation (IGCSE, GCSE, A-Levels, SAT, ACT), technology skills and professional development for children, teenagers, adults and professionals. Free assessment & diagnostic test.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-ink">
        {children}
      </body>
    </html>
  );
}
