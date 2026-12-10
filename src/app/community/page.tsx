"use client";

import { useState } from "react";
import type { Post, PostCategory } from "@/types";
import styles from "./page.module.css";

const mockPosts: Post[] = [
  { id: "post1", title: "🎉 겨울 세일 안내 — 전 상품 10% 할인!", content: "12월 한 달간 진행됩니다.", category: "notice", authorId: "admin", authorName: "관리자", views: 234, createdAt: "2026-12-01", updatedAt: "2026-12-01" },
  { id: "post2", title: "대설 지역 배송 지연 안내", content: "일부 지역 배송이 지연될 수 있습니다.", category: "notice", authorId: "admin", authorName: "관리자", views: 156, createdAt: "2026-12-05", updatedAt: "2026-12-05" },
  { id: "post3", title: "오버핏 니트 가디건 색감 너무 좋아요!", content: "블랙 M 사이즈 샀는데 핏도 예쁘고 따뜻해요.", category: "review", authorId: "u1", authorName: "김민수", views: 42, createdAt: "2026-12-08", updatedAt: "2026-12-08" },
  { id: "post4", title: "레더 토트백 실물 후기", content: "가죽 질감이 고급스러워요.", category: "review", authorId: "u3", authorName: "박서준", views: 89, createdAt: "2026-12-07", updatedAt: "2026-12-07" },
  { id: "post5", title: "사이즈 문의 — M이랑 L 차이가 많이 나나요?", content: "니트 가디건 기준입니다.", category: "qna", authorId: "u2", authorName: "이지은", views: 18, createdAt: "2026-12-09", updatedAt: "2026-12-09" },
  { id: "post6", title: "교환 접수 했는데 언제 처리되나요?", content: "12/5에 접수했습니다.", category: "qna", authorId: "u4", authorName: "최유진", views: 7, createdAt: "2026-12-10", updatedAt: "2026-12-10" },
];

const categoryLabels: Record<PostCategory, string> = {
  notice: "공지",
  review: "리뷰",
  qna: "Q&A",
};

const badgeStyles: Record<PostCategory, string> = {
  notice: styles.badgeNotice,
  review: styles.badgeReview,
  qna: styles.badgeQna,
};

type FilterType = "all" | PostCategory;

export default function CommunityPage() {
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = filter === "all"
    ? mockPosts
    : mockPosts.filter((p) => p.category === filter);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>커뮤니티</h1>

      <div className={styles.tabs}>
        {(["all", "notice", "review", "qna"] as FilterType[]).map((f) => (
          <button
            key={f}
            className={`${styles.tab} ${filter === f ? styles.tabActive : ""}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "전체" : categoryLabels[f as PostCategory]}
          </button>
        ))}
      </div>

      <div className={styles.postList}>
        {filtered.length === 0 ? (
          <div className={styles.emptyState}>게시글이 없습니다</div>
        ) : (
          filtered.map((post) => (
            <div key={post.id} className={styles.postItem}>
              <span className={`${styles.postBadge} ${badgeStyles[post.category]}`}>
                {categoryLabels[post.category]}
              </span>
              <div className={styles.postInfo}>
                <div className={styles.postTitle}>{post.title}</div>
                <div className={styles.postMeta}>{post.authorName} · {post.createdAt}</div>
              </div>
              <span className={styles.postViews}>👁 {post.views}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
