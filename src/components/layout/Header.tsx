"use client";

import Link from "next/link";
import { useDarkMode } from "@/hooks/useDarkMode";
import styles from "./Header.module.css";

export default function Header() {
  const { isDark, toggle } = useDarkMode();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          NextShop
        </Link>

        <nav className={styles.nav}>
          <Link href="/products" className={styles.navLink}>상품</Link>
          <Link href="/cart" className={styles.navLink}>장바구니</Link>
          <Link href="/mypage" className={styles.navLink}>마이페이지</Link>
          <Link href="/community" className={styles.navLink}>커뮤니티</Link>
          <Link href="/chat" className={styles.navLink}>상담</Link>
        </nav>

        <div className={styles.actions}>
          <button onClick={toggle} className={styles.themeToggle} aria-label="다크모드 토글">
            {isDark ? "☀️" : "🌙"}
          </button>
          <Link href="/auth/login" className={styles.loginButton}>
            로그인
          </Link>
        </div>
      </div>
    </header>
  );
}
