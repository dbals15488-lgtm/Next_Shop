"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addPost } from "@/lib/services/postService";
import { useAuthStore } from "@/store/useAuthStore";
import RichEditor from "@/components/common/RichEditor";
import type { PostCategory } from "@/types";
import styles from "../../page.module.css";

export default function AdminPostWritePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>("notice");
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    if (!title.trim()) return alert("제목을 입력하세요.");
    if (!content.trim()) return alert("내용을 입력하세요.");

    setSaving(true);
    try {
      const now = new Date().toISOString().slice(0, 19);
      await addPost({
        title: title.trim(),
        content: content.trim(),
        category,
        authorId: user?.uid || "",
        authorName: user?.name || "관리자",
        views: 0,
        createdAt: now,
        updatedAt: now,
      });
      router.push("/admin/posts");
    } catch {
      alert("게시글 작성에 실패했습니다.");
      setSaving(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>게시글 작성</h1>
        <button className={styles.headerBackBtn} onClick={() => router.push("/admin/posts")}>
          <span className={styles.btnIcon}>←</span> 목록으로
        </button>
      </div>

      <div className={styles.formPageBody}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>분류</label>
          <div className={styles.exposureToggle}>
            <button
              className={`${styles.exposureToggleBtn} ${category === "notice" ? styles.exposureToggleBtnActive : ""}`}
              onClick={() => setCategory("notice")}
              type="button"
            >공지</button>
            <button
              className={`${styles.exposureToggleBtn} ${category === "qna" ? styles.exposureToggleBtnActive : ""}`}
              onClick={() => setCategory("qna")}
              type="button"
            >Q&A</button>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>제목</label>
          <input
            className={styles.formInput}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="게시글 제목을 입력하세요"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>내용</label>
          <div className={styles.editorWrapper}>
            <RichEditor value={content} onChange={setContent} placeholder="게시글 내용을 입력하세요" />
          </div>
        </div>

        <div className={styles.formActions}>
          <button className={styles.formCancelBtn} onClick={() => router.push("/admin/posts")}>취소</button>
          <button className={styles.formSubmitBtn} onClick={handleSubmit} disabled={saving}>
            {saving ? "작성 중..." : "게시글 작성"}
          </button>
        </div>
      </div>
    </div>
  );
}
