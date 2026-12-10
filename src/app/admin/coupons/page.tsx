"use client";

import { useState } from "react";
import Link from "next/link";
import type { Coupon } from "@/types";
import styles from "../page.module.css";

const mockCoupons: Coupon[] = [
  { id: "cpn1", code: "WELCOME10", type: "percent", value: 10, minOrderAmount: 30000, expiresAt: "2027-01-31", isActive: true },
  { id: "cpn2", code: "WINTER5000", type: "fixed", value: 5000, minOrderAmount: 50000, expiresAt: "2027-02-28", isActive: true },
  { id: "cpn3", code: "NEWYEAR15", type: "percent", value: 15, minOrderAmount: 40000, expiresAt: "2026-12-31", isActive: false },
];

export default function AdminCouponsPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", type: "percent", value: "", minOrderAmount: "", expiresAt: "" });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>쿠폰 관리</h1>

      <div className={styles.nav}>
        <Link href="/admin" className={styles.navLink}>대시보드</Link>
        <Link href="/admin/products" className={styles.navLink}>상품 관리</Link>
        <Link href="/admin/orders" className={styles.navLink}>주문 관리</Link>
        <Link href="/admin/coupons" className={`${styles.navLink} ${styles.navLinkActive}`}>쿠폰 관리</Link>
        <Link href="/admin/posts" className={styles.navLink}>게시판 관리</Link>
      </div>

      <div className={styles.toolbar}>
        <div />
        <button className={styles.primaryButton} onClick={() => setShowForm(!showForm)}>
          {showForm ? "취소" : "+ 쿠폰 발행"}
        </button>
      </div>

      {showForm && (
        <div className={styles.card} style={{ marginBottom: "1.5rem" }}>
          <div className={styles.cardTitle}>새 쿠폰 발행</div>
          <div className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>쿠폰 코드</label>
              <input className={styles.formInput} name="code" value={form.code} onChange={handleChange} placeholder="WELCOME10" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>할인 유형</label>
              <select className={styles.formSelect} name="type" value={form.type} onChange={handleChange}>
                <option value="percent">퍼센트 (%)</option>
                <option value="fixed">정액 (원)</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>할인 값</label>
              <input className={styles.formInput} name="value" value={form.value} onChange={handleChange} type="number" placeholder={form.type === "percent" ? "10" : "5000"} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>최소 주문금액</label>
              <input className={styles.formInput} name="minOrderAmount" value={form.minOrderAmount} onChange={handleChange} type="number" placeholder="30000" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>만료일</label>
              <input className={styles.formInput} name="expiresAt" value={form.expiresAt} onChange={handleChange} type="date" />
            </div>
            <button className={styles.primaryButton}>발행하기</button>
          </div>
        </div>
      )}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>코드</th>
              <th>유형</th>
              <th>할인</th>
              <th>최소 주문</th>
              <th>만료일</th>
              <th>상태</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {mockCoupons.map((coupon) => (
              <tr key={coupon.id}>
                <td style={{ fontWeight: 600 }}>{coupon.code}</td>
                <td>{coupon.type === "percent" ? "퍼센트" : "정액"}</td>
                <td>{coupon.type === "percent" ? `${coupon.value}%` : `${coupon.value.toLocaleString()}원`}</td>
                <td>{coupon.minOrderAmount.toLocaleString()}원</td>
                <td>{coupon.expiresAt}</td>
                <td>
                  <span className={`${styles.badge} ${coupon.isActive ? styles.badgeDelivered : styles.badgeCancelled}`}>
                    {coupon.isActive ? "활성" : "비활성"}
                  </span>
                </td>
                <td>
                  <button className={styles.actionButton}>
                    {coupon.isActive ? "비활성화" : "활성화"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
