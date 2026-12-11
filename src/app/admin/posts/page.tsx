"use client";

import { useState, useEffect } from "react";
import { getPosts, deletePost } from "@/lib/services/postService";
import type { Post, PostCategory } from "@/types";
import styles from "../page.module.css";

const categoryLabels: Record<string, string> = {
  notice: "공지",
  qna: "Q&A",
};

type FilterType = "all" | PostCategory;

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPosts().then((data) => {
      setPosts(data);
      setLoading(false);
    });
  }, []);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`"${title}" 게시글을 삭제하시겠습니까?`)) return;
    await deletePost(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  const filtered = filter === "all"
    ? posts
    : posts.filter((p) => p.category === filter);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>게시판 관리</h1>

      <div className={styles.toolbar}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["all", "notice", "qna"] as FilterType[]).map((f) => (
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
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: "center", padding: "40px 0", color: "#999" }}>게시글이 없습니다</p>
      ) : (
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
                    <span className={`${styles.badge} ${post.category === "notice" ? styles.badgeShipping : styles.badgePending}`}>
                      {categoryLabels[post.category]}
                    </span>
                  </td>
                  <td>{post.title}</td>
                  <td>{post.authorName}</td>
                  <td>{post.views}</td>
                  <td>{post.createdAt}</td>
                  <td>
                    <button className={styles.actionButton} onClick={() => handleDelete(post.id, post.title)} style={{ color: "var(--color-error)" }}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
