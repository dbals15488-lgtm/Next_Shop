"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDarkMode } from "@/hooks/useDarkMode";
import { useAuthStore } from "@/store/useAuthStore";
import styles from "./Header.module.css";

const productCategories = [
  { label: "전체", href: "/products" },
  { label: "상의", href: "/products?category=상의" },
  { label: "하의", href: "/products?category=하의" },
  { label: "아우터", href: "/products?category=아우터" },
  { label: "가방", href: "/products?category=가방" },
  { label: "액세서리", href: "/products?category=액세서리" },
];

const myMenuItems = [
  { label: "마이페이지", href: "/mypage" },
  { label: "장바구니", href: "/cart" },
  { label: "1:1 상담", href: "/chat" },
];

function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return { open, setOpen, ref };
}

export default function Header() {
  const router = useRouter();
  const { isDark, toggle } = useDarkMode();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const productDrop = useDropdown();
  const myDrop = useDropdown();

  async function handleLogout() {
    if (!confirm("정말 로그아웃 하시겠습니까?")) return;
    await logout();
    router.push("/");
  }

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {/* 왼쪽: 로고 */}
        <Link href="/" className={styles.logo}>
          NextShop
        </Link>

        {/* 중앙: 메인 네비게이션 */}
        <nav className={styles.nav}>
          <div
            className={styles.dropdownWrap}
            ref={productDrop.ref}
            onMouseEnter={() => productDrop.setOpen(true)}
            onMouseLeave={() => productDrop.setOpen(false)}
          >
            <Link href="/products" className={styles.navLink}>
              상품
              <span className={styles.navArrow}>▾</span>
            </Link>
            {productDrop.open && (
              <div className={styles.dropdown}>
                {productCategories.map((cat) => (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    className={styles.dropdownItem}
                    onClick={() => productDrop.setOpen(false)}
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/community" className={styles.navLink}>커뮤니티</Link>
        </nav>

        {/* 오른쪽: 다크모드 / 내 메뉴 / 로그인 */}
        <div className={styles.actions}>
          <button onClick={toggle} className={styles.themeToggle} aria-label="다크모드 토글">
            {isDark ? "☀️" : "🌙"}
          </button>

          <div
            className={styles.dropdownWrap}
            ref={myDrop.ref}
            onMouseEnter={() => myDrop.setOpen(true)}
            onMouseLeave={() => myDrop.setOpen(false)}
          >
            <button className={styles.myMenuBtn}>
              내 메뉴
              <span className={styles.navArrow}>▾</span>
            </button>
            {myDrop.open && (
              <div className={`${styles.dropdown} ${styles.dropdownRight}`}>
                {myMenuItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={styles.dropdownItem}
                    onClick={() => myDrop.setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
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
