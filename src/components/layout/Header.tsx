"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import styles from "./Header.module.css";

const settingItems = [
  { label: "마이페이지", href: "/mypage" },
  { label: "장바구니", href: "/cart" },
  { label: "1:1 상담", href: "/chat" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { isDark, toggle } = useDarkMode();
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const logout = useAuthStore((s) => s.logout);
  const cartCount = useCartStore((s) => s.getTotalCount());
  const [settingOpen, setSettingOpen] = useState(false);
  const settingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (settingRef.current && !settingRef.current.contains(e.target as Node)) {
        setSettingOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  async function handleLogout() {
    if (!confirm("정말 로그아웃 하시겠습니까?")) return;
    await logout();
    router.push("/");
  }

  const menuItems = isAdmin()
    ? [...settingItems, { label: "관리자 페이지", href: "/admin" }]
    : settingItems;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          NextShop
        </Link>

        <nav className={styles.nav}>
          <Link href="/products" className={styles.navLink}>전체</Link>
          <Link href="/products?category=상의" className={styles.navLink}>상의</Link>
          <Link href="/products?category=하의" className={styles.navLink}>하의</Link>
          <Link href="/products?category=아우터" className={styles.navLink}>아우터</Link>
          <Link href="/products?category=가방" className={styles.navLink}>가방</Link>
          <Link href="/products?category=액세서리" className={styles.navLink}>액세서리</Link>
          <Link href="/community" className={styles.navLink}>커뮤니티</Link>
        </nav>

        <div className={styles.actions}>
          <button onClick={toggle} className={styles.themeToggle} aria-label="다크모드 토글">
            {isDark ? "☀️" : "🌙"}
          </button>

          <div
            className={styles.dropdownWrap}
            ref={settingRef}
            onMouseEnter={() => setSettingOpen(true)}
            onMouseLeave={() => setSettingOpen(false)}
          >
            <button className={styles.settingBtn} aria-label="설정">
              {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
            {settingOpen && (
              <div className={styles.dropdown}>
                <div className={styles.dropdownMenu}>
                  {menuItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={styles.dropdownItem}
                      onClick={() => setSettingOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {user ? (
            <button onClick={handleLogout} className={styles.loginButton}>
              로그아웃
            </button>
          ) : (
            <Link href="/auth/login" className={styles.loginButton}>
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
