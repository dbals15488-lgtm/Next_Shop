"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getPostById, incrementViews, deletePost } from "@/lib/services/postService";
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

function maskName(name: string): string {
  if (name.length <= 2) return name[0] + "***";
  return name.slice(0, 2) + "***";
}

function PostDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await getPostById(id);
      if (data) {
        setPost(data);
        await incrementViews(id);
      }
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleDelete() {
    if (!confirm("이 게시글을 삭제하시겠습니까?")) return;
    await deletePost(id);
    router.push("/community");
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <p>게시글을 찾을 수 없습니다</p>
          <Link href="/community" className={styles.backLink}>목록으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  const isAuthor = user?.uid === post.authorId;
  const canManage = isAuthor || isAdmin();
  const displayName = post.category === "notice" ? post.authorName : maskName(post.authorName);

  return (
    <div className={styles.container}>
      <Link href="/community" className={styles.backLink}>← 목록으로</Link>

      <article className={styles.article}>
        <div className={styles.articleHeader}>
          <span className={`${styles.badge} ${badgeStyles[post.category] || ""}`}>
            {categoryLabels[post.category] || post.category}
          </span>
          <h1 className={styles.articleTitle}>{post.title}</h1>
          <div className={styles.articleMeta}>
            <span>{displayName}</span>
            <span>·</span>
            <span>{post.createdAt}</span>
            <span>·</span>
            <span>조회 {post.views + 1}</span>
          </div>
        </div>

        <div className={styles.articleContent}>
          {post.content.split("\n").map((line, i) => (
            <p key={i}>{line || " "}</p>
          ))}
        </div>

        {canManage && (
          <div className={styles.articleActions}>
            <Link href={`/community/${id}/edit`} className={styles.editButton}>수정</Link>
            <button onClick={handleDelete} className={styles.deleteButton}>삭제</button>
          </div>
        )}
      </article>
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <Suspense fallback={<div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p></div>}>
      <PostDetail />
    </Suspense>
  );
}
