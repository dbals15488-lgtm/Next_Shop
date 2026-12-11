"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getPosts } from "@/lib/services/postService";
import { seedPosts } from "@/lib/seed";
import { useAuthStore } from "@/store/useAuthStore";
import type { Post, PostCategory } from "@/types";
import styles from "./page.module.css";

const categoryLabels: Record<PostCategory, string> = {
  notice: "공지",
  qna: "Q&A",
};

const badgeStyles: Record<PostCategory, string> = {
  notice: styles.badgeNotice,
  qna: styles.badgeQna,
};

type FilterType = "all" | PostCategory;

function maskName(name: string): string {
  if (name.length <= 2) return name[0] + "***";
  return name.slice(0, 2) + "***";
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);

  useEffect(() => {
    async function load() {
      await seedPosts();
      const data = await getPosts();
      setPosts(data.filter((p) => p.category === "notice" || p.category === "qna"));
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

  const canWrite = user && (isAdmin() || true);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>커뮤니티</h1>
        {canWrite && (
          <Link href="/community/write" className={styles.writeButton}>
            글쓰기
          </Link>
        )}
      </div>

      <div className={styles.tabs}>
        {(["all", "notice", "qna"] as FilterType[]).map((f) => (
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
            <Link key={post.id} href={`/community/${post.id}`} className={styles.postItem}>
              <span className={`${styles.postBadge} ${badgeStyles[post.category] || ""}`}>
                {categoryLabels[post.category] || post.category}
              </span>
              <div className={styles.postInfo}>
                <div className={styles.postTitle}>{post.title}</div>
                <div className={styles.postMeta}>
                  {post.category === "notice" ? post.authorName : maskName(post.authorName)} · {post.createdAt}
                </div>
              </div>
              <span className={styles.postViews}>조회 {post.views}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
