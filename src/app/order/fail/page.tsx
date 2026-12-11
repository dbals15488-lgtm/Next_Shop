"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import styles from "../page.module.css";

function FailContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const message = searchParams.get("message");

  return (
    <div className={styles.container}>
      <div className={styles.empty}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>😞</p>
        <p style={{ marginBottom: 8, fontWeight: 700, fontSize: 22, color: "var(--color-error)" }}>결제에 실패했습니다</p>
        {message && <p style={{ marginBottom: 8, color: "var(--color-text-secondary)" }}>{message}</p>}
        {code && <p style={{ marginBottom: 24, fontSize: 13, color: "var(--color-text-muted)" }}>오류 코드: {code}</p>}
        <Link href="/cart" style={{ padding: "12px 28px", background: "var(--color-primary)", color: "#fff", borderRadius: 10, fontWeight: 600, fontSize: 14 }}>
          장바구니로 돌아가기
        </Link>
      </div>
    </div>
  );
}

export default function OrderFailPage() {
  return (
    <Suspense fallback={<div className={styles.container}><div className={styles.empty}>로딩 중...</div></div>}>
      <FailContent />
    </Suspense>
  );
}
