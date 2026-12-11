"use client";

import { usePathname } from "next/navigation";
import styles from "./Footer.module.css";

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <p className={styles.logo}>NextShop</p>
          <p className={styles.desc}>Next.js 기반 이커머스 플랫폼</p>
        </div>
        <p className={styles.copyright}>
          &copy; 2026 NextShop. 포트폴리오 프로젝트입니다.
        </p>
      </div>
    </footer>
  );
}
