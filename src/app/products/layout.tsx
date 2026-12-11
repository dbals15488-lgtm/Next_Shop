import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "전체 상품",
  description: "NextShop의 다양한 패션 아이템을 카테고리별로 검색하고 비교해보세요.",
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
