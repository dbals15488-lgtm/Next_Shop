import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "로그인 / 회원가입",
  description: "NextShop 계정으로 로그인하거나 새 계정을 만드세요.",
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
