"use client";

import { useState } from "react";
import Link from "next/link";
import type { Post } from "@/types";
import styles from "../page.module.css";

const mockPosts: Post[] = [
  { id: "post1", title: "겨울 세일 안내", content: "12월 한 달간 전 상품 10% 할인!", category: "notice", authorId: "admin", authorName: "관리자", views: 234, createdAt: "2026-12-01", updatedAt: "2026-12-01" },
  { id: "post2", title: "배송 지연 안내", content: "대설로 인한 일부 지역 배송 지연", category: "notice", authorId: "admin", authorName: "관리자", views: 156, createdAt: "2026-12-05", updatedAt: "2026-12-05" },
  { id: "post3", title: "니트 가디건 너무 좋아요!", content: "색감도 좋고 따뜻해요", category: "review", authorId: "user1", authorName: "김민수", views: 42, createdAt: "2026-12-08", updatedAt: "2026-12-08" },
  { id: "post4", title: "사이즈 문의", content: "M사이즈 어깨 넓이가 어떻게 되나요?", category: "qna", authorId: "user2", authorName: "이지은", views: 18, createdAt: "2026-12-09", updatedAt: "2026-12-09" },
];

const categoryLabels: Record<string, string> = {
  notice: "공지",
  review: "리뷰",
  qna: "Q&A",
};

type FilterType = "all" | "notice" | "review" | "qna";

export default function AdminPostsPage() {
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = filter === "all"
    ? mockPosts
    : mockPosts.filter((p) => p.category === filter);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>게시판 관리</h1>

      <div className={styles.nav}>
        <Link href="/admin" className={styles.navLink}>대시보드</Link>
        <Link href="/admin/products" className={styles.navLink}>상품 관리</Link>
        <Link href="/admin/orders" className={styles.navLink}>주문 관리</Link>
        <Link href="/admin/coupons" className={styles.navLink}>쿠폰 관리</Link>
        <Link href="/admin/posts" className={`${styles.navLink} ${styles.navLinkActive}`}>게시판 관리</Link>
      </div>

      <div className={styles.toolbar}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["all", "notice", "review", "qna"] as FilterType[]).map((f) => (
            <button
              key={f}
              className={styles.actionButton}
              onClick={() => setFilter(f)}
              style={filter === f ? { background: "var(--color-primary)", color: "#fff", borderColor: "var(--color-primary)" } : {}}
            >
              {f === "all" ? "전체" : categoryLabels[f]}
            </button>
          ))}
        </div>
        <button className={styles.primaryButton}>+ 공지 작성</button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>분류</th>
              <th>제목</th>
              <th>작성자</th>
              <th>조회</th>
              <th>작성일</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((post) => (
              <tr key={post.id}>
                <td>
                  <span className={`${styles.badge} ${post.category === "notice" ? styles.badgeShipping : post.category === "review" ? styles.badgeDelivered : styles.badgePending}`}>
                    {categoryLabels[post.category]}
                  </span>
                </td>
                <td>{post.title}</td>
                <td>{post.authorName}</td>
                <td>{post.views}</td>
                <td>{post.createdAt}</td>
                <td>
                  <button className={styles.actionButton}>수정</button>
                  {" "}
                  <button className={styles.actionButton}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
