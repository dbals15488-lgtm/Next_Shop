"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPostById, updatePost } from "@/lib/services/postService";
import RichEditor from "@/components/common/RichEditor";
import type { Post, PostCategory } from "@/types";
import styles from "../../../page.module.css";

function PostEditContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<PostCategory>("notice");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPostById(id).then((data) => {
      if (data) {
        setPost(data);
        setTitle(data.title);
        setContent(data.content);
        setCategory(data.category);
      }
      setLoading(false);
    });
  }, [id]);

  async function handleSave() {
    if (!title.trim()) return alert("제목을 입력하세요.");
    if (!content.trim()) return alert("내용을 입력하세요.");

    setSaving(true);
    try {
      const now = new Date().toISOString().slice(0, 19);
      await updatePost(id, {
        title: title.trim(),
        content: content.trim(),
        category,
        updatedAt: now,
      });
      router.push(`/admin/posts/${id}`);
    } catch {
      alert("수정에 실패했습니다.");
      setSaving(false);
    }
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
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>게시글 수정</h1>
        <button className={styles.headerBackBtn} onClick={() => router.push(`/admin/posts/${id}`)}>
          <span className={styles.btnIcon}>←</span> 돌아가기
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
          <button className={styles.formCancelBtn} onClick={() => router.push(`/admin/posts/${id}`)}>취소</button>
          <button className={styles.formSubmitBtn} onClick={handleSave} disabled={saving}>
            {saving ? "저장 중..." : "수정 완료"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPostEditPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</div>}>
      <PostEditContent />
    </Suspense>
  );
}
