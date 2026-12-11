"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { addPost } from "@/lib/services/postService";
import { useAuthStore } from "@/store/useAuthStore";
import type { PostCategory } from "@/types";
import styles from "./page.module.css";

export default function WritePostPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>(isAdmin() ? "notice" : "qna");
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.loginRequired}>
          <p>로그인이 필요합니다</p>
          <Link href="/auth/login" className={styles.loginLink}>로그인하기</Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 입력해주세요.");
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString().slice(0, 10);
    await addPost({
      title: title.trim(),
      content: content.trim(),
      category,
      authorId: user!.uid,
      authorName: user!.email?.split("@")[0] || "익명",
      views: 0,
      createdAt: now,
      updatedAt: now,
    });

    router.push("/community");
  }

  return (
    <div className={styles.container}>
      <Link href="/community" className={styles.backLink}>← 목록으로</Link>

      <h1 className={styles.title}>글쓰기</h1>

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
          <Link href="/community" className={styles.cancelButton}>취소</Link>
          <button type="submit" className={styles.submitButton} disabled={submitting}>
            {submitting ? "등록 중..." : "등록하기"}
          </button>
        </div>
      </form>
    </div>
  );
}
