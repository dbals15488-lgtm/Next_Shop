"use client";

import { useState, useEffect } from "react";
import { getPosts } from "@/lib/services/postService";
import { seedPosts } from "@/lib/seed";
import type { Post, PostCategory } from "@/types";
import styles from "./page.module.css";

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
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    async function load() {
      await seedPosts();
      const data = await getPosts();
      setPosts(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  const filtered = filter === "all"
    ? posts
    : posts.filter((p) => p.category === filter);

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
