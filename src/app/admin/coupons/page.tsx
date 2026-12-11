"use client";

import { useState, useEffect } from "react";
import { getCoupons, addCoupon, updateCoupon, deleteCoupon } from "@/lib/services/couponService";
import type { Coupon, CouponType } from "@/types";
import styles from "../page.module.css";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", type: "percent" as CouponType, value: "", minOrderAmount: "", expiresAt: "" });

  useEffect(() => {
    getCoupons().then((data) => {
      setCoupons(data);
      setLoading(false);
    });
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit() {
    if (!form.code || !form.value || !form.minOrderAmount || !form.expiresAt) {
      alert("모든 항목을 입력해주세요.");
      return;
    }

    const newId = await addCoupon({
      code: form.code.toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrderAmount: Number(form.minOrderAmount),
      expiresAt: form.expiresAt,
      isActive: true,
    });

    setCoupons((prev) => [
      ...prev,
      { id: newId, code: form.code.toUpperCase(), type: form.type, value: Number(form.value), minOrderAmount: Number(form.minOrderAmount), expiresAt: form.expiresAt, isActive: true },
    ]);
    setForm({ code: "", type: "percent", value: "", minOrderAmount: "", expiresAt: "" });
    setShowForm(false);
  }

  async function handleToggle(coupon: Coupon) {
    await updateCoupon(coupon.id, { isActive: !coupon.isActive });
    setCoupons((prev) =>
      prev.map((c) => (c.id === coupon.id ? { ...c, isActive: !c.isActive } : c))
    );
  }

  async function handleDelete(id: string, code: string) {
    if (!confirm(`"${code}" 쿠폰을 삭제하시겠습니까?`)) return;
    await deleteCoupon(id);
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>쿠폰 관리</h1>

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
            <button className={styles.primaryButton} onClick={handleSubmit}>발행하기</button>
          </div>
        </div>
      )}

      {coupons.length === 0 ? (
        <p style={{ textAlign: "center", padding: "40px 0", color: "#999" }}>등록된 쿠폰이 없습니다</p>
      ) : (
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
              {coupons.map((coupon) => (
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
                    <button className={styles.actionButton} onClick={() => handleToggle(coupon)}>
                      {coupon.isActive ? "비활성화" : "활성화"}
                    </button>
                    {" "}
                    <button className={styles.actionButton} onClick={() => handleDelete(coupon.id, coupon.code)} style={{ color: "var(--color-error)" }}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
