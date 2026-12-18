"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPostById, deletePost } from "@/lib/services/postService";
import type { Post } from "@/types";
import styles from "../../page.module.css";

const categoryLabels: Record<string, string> = { notice: "공지", qna: "Q&A" };

function PostDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPostById(id).then((data) => {
      setPost(data);
      setLoading(false);
    });
  }, [id]);

  async function handleDelete() {
    if (!post) return;
    if (!confirm(`"${post.title}" 게시글을 삭제하시겠습니까?`)) return;
    await deletePost(post.id);
    router.push("/admin/posts");
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>게시글을 찾을 수 없습니다.</p>
        <div style={{ textAlign: "center" }}>
          <button className={styles.headerBackBtn} onClick={() => router.push("/admin/posts")}>
            <span className={styles.btnIcon}>←</span> 목록으로
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={styles.previewBar}>
        <div className={styles.previewBarLeft}>
          <span className={styles.previewBadge}>미리보기</span>
          <span className={styles.previewProductName}>{post.title}</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className={styles.tableEditBtn} onClick={() => router.push(`/admin/posts/${id}/edit`)}>✏️ 수정</button>
          <button className={styles.tableDeleteBtn} onClick={handleDelete}>🗑 삭제</button>
          <button className={styles.headerBackBtn} onClick={() => router.push("/admin/posts")} style={{ padding: "6px 16px", fontSize: "13px" }}>
            <span className={styles.btnIcon}>←</span> 목록으로
          </button>
        </div>
      </div>

      <div className={styles.previewFrame}>
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "48px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <span
              className={styles.badge}
              style={{
                background: post.category === "notice" ? "#dbeafe" : "#fef3c7",
                color: post.category === "notice" ? "#1d4ed8" : "#92400e",
                fontSize: "13px",
                padding: "4px 12px",
              }}
            >
              {categoryLabels[post.category]}
            </span>
          </div>

          <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "16px", lineHeight: 1.4, color: "var(--color-text)" }}>{post.title}</h1>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px", paddingBottom: "20px", borderBottom: "1px solid var(--color-border)" }}>
            <span style={{ fontSize: "14px", color: "var(--color-text-secondary)", fontWeight: 600 }}>{post.authorName}</span>
            <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>{post.createdAt.slice(0, 10)}</span>
            <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>조회 {post.views}</span>
          </div>

          <div
            style={{
              lineHeight: 1.8,
              fontSize: "15px",
              color: "var(--color-text)",
              minHeight: "300px",
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </div>
      </div>
    </div>
  );
}

export default function AdminPostDetailPage() {
  return (
    <Suspense fallback={<div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p></div>}>
      <PostDetailContent />
    </Suspense>
  );
}
