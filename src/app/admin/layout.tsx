"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import AdminHeader from "@/components/layout/AdminHeader";
import styles from "./layout.module.css";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const authorized = !isLoading && user && isAdmin();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch {
      setError("관리자 계정 정보가 올바르지 않습니다.");
    }
    setSubmitting(false);
  }

  return (
    <>
      {!authorized && (
        <div className={styles.guard}>
          {isLoading ? (
            <p className={styles.loadingText}>로딩 중...</p>
          ) : (
            <div className={styles.loginCard}>
              <div className={styles.loginLogo}>NextShop <span className={styles.adminBadge}>Admin</span></div>
              <p className={styles.loginDesc}>관리자 계정으로 로그인해주세요</p>

              {user && !isAdmin() && (
                <div className={styles.warningBox}>
                  현재 계정({user.email})은 관리자 권한이 없습니다.
                </div>
              )}

              <form onSubmit={handleLogin} className={styles.loginForm}>
                <input
                  className={styles.loginInput}
                  type="email"
                  placeholder="관리자 이메일"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  className={styles.loginInput}
                  type="password"
                  placeholder="비밀번호"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {error && <p className={styles.errorText}>{error}</p>}
                <button type="submit" className={styles.loginButton} disabled={submitting}>
                  {submitting ? "로그인 중..." : "관리자 로그인"}
                </button>
              </form>

              <Link href="/" className={styles.backLink}>← 쇼핑몰로 돌아가기</Link>
            </div>
          )}
        </div>
      )}
      {authorized && <AdminHeader />}
      <div style={authorized ? undefined : { display: "none" }}>
        {children}
      </div>
    </>
  );
}
