import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "마이페이지",
  description: "주문내역, 배송조회, 개인정보 수정을 관리하세요.",
};

export default function MyPageLayout({ children }: { children: React.ReactNode }) {
  return children;
}
