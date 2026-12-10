"use client";

import { useState } from "react";
import Link from "next/link";
import { mockProducts } from "@/lib/mockData";
import styles from "../page.module.css";

export default function AdminProductsPage() {
  const [search, setSearch] = useState("");

  const filtered = mockProducts.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>상품 관리</h1>

      <div className={styles.nav}>
        <Link href="/admin" className={styles.navLink}>대시보드</Link>
        <Link href="/admin/products" className={`${styles.navLink} ${styles.navLinkActive}`}>상품 관리</Link>
        <Link href="/admin/orders" className={styles.navLink}>주문 관리</Link>
        <Link href="/admin/coupons" className={styles.navLink}>쿠폰 관리</Link>
        <Link href="/admin/posts" className={styles.navLink}>게시판 관리</Link>
      </div>

      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="상품명 검색..."
        />
        <button className={styles.primaryButton}>+ 상품 등록</button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>상품명</th>
              <th>카테고리</th>
              <th>가격</th>
              <th>옵션 수</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td>{product.price.toLocaleString()}원</td>
                <td>{product.options.length}개</td>
                <td>
                  <button className={styles.actionButton}>수정</button>
                  {" "}
                  <button className={styles.actionButton}>삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
