import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tedori-calc.vercel.app";

export const metadata: Metadata = {
  title: "手取り計算機 - 年収・月収から手取りを無料計算",
  description:
    "額面年収・月収から所得税・住民税・社会保険料を自動計算し、手取り額を即座に表示。年収別手取り早見表や転職後シミュレーションも搭載した無料ツールです。",
  keywords: ["手取り計算", "年収 手取り", "所得税計算", "住民税計算", "社会保険料", "給料 手取り", "転職 年収"],
  authors: [{ name: "手取り計算機" }],
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: siteUrl,
    siteName: "手取り計算機",
    title: "手取り計算機 - 年収・月収から手取りを無料計算",
    description: "額面から所得税・住民税・社会保険料を自動計算。手取り額を即座に表示する無料ツール。",
    images: [{ url: `${siteUrl}/og-image.png`, width: 1200, height: 630, alt: "手取り計算機" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "手取り計算機 - 年収・月収から手取りを無料計算",
    description: "額面から所得税・住民税・社会保険料を自動計算。手取り額を即座に表示する無料ツール。",
    images: [`${siteUrl}/og-image.png`],
  },
  robots: { index: true, follow: true },
  verification: {
    google: "9hsoM-4jQQ8ck8mOn39f6Z5K9A5QZOZzd_AdUX24QPM",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8297663476934392"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-800 antialiased">{children}</body>
    </html>
  );
}
