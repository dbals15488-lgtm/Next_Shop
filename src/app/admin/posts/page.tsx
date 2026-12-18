"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getPosts, deletePost } from "@/lib/services/postService";
import type { Post, PostCategory } from "@/types";
import styles from "../page.module.css";

const categoryLabels: Record<string, string> = { notice: "공지", qna: "Q&A" };
type FilterType = "all" | PostCategory;

export default function AdminPostsPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPosts().then((data) => {
      setPosts(data);
      setLoading(false);
    });
  }, []);

  async function handleDelete(e: React.MouseEvent, id: string, title: string) {
    e.stopPropagation();
    if (!confirm(`"${title}" 게시글을 삭제하시겠습니까?`)) return;
    await deletePost(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  const filtered = filter === "all" ? posts : posts.filter((p) => p.category === filter);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>게시판 관리</h1>
        <button className={styles.headerAddBtn} onClick={() => router.push("/admin/posts/write")}>
          <span className={styles.btnIcon}>✏️</span> 게시글 작성
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.filterRow}>
          {(["all", "notice", "qna"] as FilterType[]).map((f) => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? `전체 (${posts.length})` : `${categoryLabels[f]} (${posts.filter((p) => p.category === f).length})`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: "center", padding: "40px 0", color: "var(--color-text-muted)" }}>게시글이 없습니다</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: "70px", textAlign: "center" }}>분류</th>
                <th style={{ width: "40%", textAlign: "center" }}>제목</th>
                <th style={{ width: "80px", textAlign: "center" }}>작성자</th>
                <th style={{ width: "60px", textAlign: "center" }}>조회</th>
                <th style={{ width: "110px", textAlign: "center" }}>작성일</th>
                <th style={{ width: "160px", textAlign: "center" }}>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((post) => (
                <tr key={post.id}>
                  <td style={{ textAlign: "center" }}>
                    <span
                      className={styles.badge}
                      style={{
                        background: post.category === "notice" ? "#dbeafe" : "#fef3c7",
                        color: post.category === "notice" ? "#1d4ed8" : "#92400e",
                      }}
                    >
                      {categoryLabels[post.category]}
                    </span>
                  </td>
                  <td style={{ maxWidth: 0 }}>
                    <span
                      className={styles.tableProductName}
                      onClick={() => router.push(`/admin/posts/${post.id}`)}
                    >
                      {post.title}
                    </span>
                  </td>
                  <td style={{ textAlign: "center" }}>{post.authorName}</td>
                  <td style={{ textAlign: "center" }}>{post.views}</td>
                  <td style={{ textAlign: "center", fontSize: "13px", color: "var(--color-text-secondary)" }}>
                    {post.createdAt.slice(0, 10)}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <div style={{ display: "inline-flex", gap: "8px", flexWrap: "nowrap" }}>
                      <button className={styles.tableEditBtn} onClick={(e) => { e.stopPropagation(); router.push(`/admin/posts/${post.id}/edit`); }}>수정</button>
                      <button className={styles.tableDeleteBtn} onClick={(e) => handleDelete(e, post.id, post.title)}>삭제</button>
                    </div>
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
