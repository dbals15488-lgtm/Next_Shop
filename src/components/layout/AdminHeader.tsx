"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./AdminHeader.module.css";

const navItems = [
  { label: "대시보드", href: "/admin" },
  { label: "상품 관리", href: "/admin/products" },
  { label: "주문 관리", href: "/admin/orders" },
  { label: "쿠폰 관리", href: "/admin/coupons" },
  { label: "게시판 관리", href: "/admin/posts" },
  { label: "상담 관리", href: "/admin/chat" },
];

export default function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/admin" className={styles.logo}>
          NextShop <span className={styles.badge}>Admin</span>
        </Link>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${pathname === item.href ? styles.navLinkActive : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link href="/" className={styles.shopLink}>
          쇼핑몰로 이동 →
        </Link>
      </div>
    </header>
  );
}
