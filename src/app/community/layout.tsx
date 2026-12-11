import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "커뮤니티",
  description: "NextShop 커뮤니티에서 공지사항과 Q&A를 확인하세요.",
};

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
