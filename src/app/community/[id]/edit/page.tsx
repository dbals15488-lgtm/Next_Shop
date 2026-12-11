"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getPostById, updatePost } from "@/lib/services/postService";
import { useAuthStore } from "@/store/useAuthStore";
import type { PostCategory } from "@/types";
import styles from "../../write/page.module.css";

function EditContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>("qna");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      const post = await getPostById(id);
      if (!post) {
        alert("게시글을 찾을 수 없습니다.");
        router.push("/community");
        return;
      }
      if (user?.uid !== post.authorId && !isAdmin()) {
        alert("수정 권한이 없습니다.");
        router.push(`/community/${id}`);
        return;
      }
      setTitle(post.title);
      setContent(post.content);
      setCategory(post.category);
      setLoading(false);
    }
    load();
  }, [id, user, isAdmin, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 입력해주세요.");
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString().slice(0, 10);
    await updatePost(id, {
      title: title.trim(),
      content: content.trim(),
      category,
      updatedAt: now,
    });

    router.push(`/community/${id}`);
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Link href={`/community/${id}`} className={styles.backLink}>← 돌아가기</Link>

      <h1 className={styles.title}>글 수정</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label className={styles.label}>분류</label>
          {isAdmin() ? (
            <select
              className={styles.select}
              value={category}
              onChange={(e) => setCategory(e.target.value as PostCategory)}
            >
              <option value="notice">공지</option>
              <option value="qna">Q&A</option>
            </select>
          ) : (
            <div className={styles.fixedCategory}>Q&A</div>
          )}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>제목</label>
          <input
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목을 입력하세요"
            maxLength={100}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>내용</label>
          <textarea
            className={styles.textarea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="내용을 입력하세요"
            rows={12}
          />
        </div>

        <div className={styles.actions}>
          <Link href={`/community/${id}`} className={styles.cancelButton}>취소</Link>
          <button type="submit" className={styles.submitButton} disabled={submitting}>
            {submitting ? "수정 중..." : "수정하기"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditPostPage() {
  return (
    <Suspense fallback={<div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p></div>}>
      <EditContent />
    </Suspense>
  );
}
