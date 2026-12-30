import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "2027 스마트 금융·노무·부동산 통합 계산기 포털",
  description:
    "프리랜서 3.3% 세금 역산기, 퇴직금 및 연차수당 계산기, 2027 최저시급 주휴수당·실수령 월급 계산기, 부동산 전월세 전환율 및 대출이자 계산기를 무료로 이용하세요.",
  verification: {
    google: "kqizGmbZVbHGHwNmWOQdESBWc-haov1avh0w_DsIu38",
    other: {
      "naver-site-verification":
        "3e64fb42dbe119046438236731381759449f4e63",
    },
  },
  other: {
    "google-adsense-account": "ca-pub-8058714617281438",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8058714617281438"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Navbar />
        {children}
        <footer className="border-t border-slate-200 px-5 py-8 text-center text-sm text-slate-500">
          <p>© 2027 스마트 금융·노무·부동산 통합 계산기 포털. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
