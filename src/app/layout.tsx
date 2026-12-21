import { Suspense } from "react";
import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NextShop | 트렌디한 온라인 쇼핑몰",
    template: "%s | NextShop",
  },
  description: "NextShop에서 최신 트렌드 패션 아이템을 만나보세요. 상의, 하의, 아우터, 가방, 액세서리까지.",
  keywords: ["쇼핑몰", "패션", "온라인쇼핑", "NextShop", "의류"],
  openGraph: {
    title: "NextShop | 트렌디한 온라인 쇼핑몰",
    description: "NextShop에서 최신 트렌드 패션 아이템을 만나보세요.",
    type: "website",
    locale: "ko_KR",
    siteName: "NextShop",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={`flex min-h-screen flex-col ${notoSansKR.className}`}>
        <Suspense>
          <Header />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense>
          <Footer />
        </Suspense>
      </body>
    </html>
  );
}
