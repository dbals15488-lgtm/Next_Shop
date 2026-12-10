"use client";

import { useState } from "react";
import Link from "next/link";
import type { OrderStatus } from "@/types";
import styles from "../page.module.css";

type MockOrder = {
  id: string;
  customer: string;
  product: string;
  price: string;
  status: OrderStatus;
  date: string;
};

const mockOrders: MockOrder[] = [
  { id: "ORD-012", customer: "김민수", product: "오버핏 니트 가디건", price: "45,000원", status: "pending", date: "2026-12-10" },
  { id: "ORD-011", customer: "이지은", product: "베이직 라운드 티셔츠 외 1건", price: "63,000원", status: "shipping", date: "2026-12-09" },
  { id: "ORD-010", customer: "박서준", product: "레더 토트백", price: "68,000원", status: "delivered", date: "2026-12-08" },
  { id: "ORD-009", customer: "최유진", product: "슬림핏 데님 팬츠", price: "52,000원", status: "cancelled", date: "2026-12-07" },
  { id: "ORD-008", customer: "정하은", product: "캐시미어 머플러", price: "38,000원", status: "preparing", date: "2026-12-07" },
  { id: "ORD-007", customer: "한소희", product: "오버핏 니트 가디건", price: "45,000원", status: "delivered", date: "2026-12-06" },
];

const statusLabels: Record<OrderStatus, string> = {
  pending: "주문 확인",
  confirmed: "주문 확정",
  preparing: "준비 중",
  shipping: "배송 중",
  delivered: "배송 완료",
  cancelled: "취소됨",
  return_requested: "반품 요청",
  exchange_requested: "교환 요청",
};

const statusStyles: Record<string, string> = {
  pending: styles.badgePending,
  confirmed: styles.badgePending,
  preparing: styles.badgePending,
  shipping: styles.badgeShipping,
  delivered: styles.badgeDelivered,
  cancelled: styles.badgeCancelled,
  return_requested: styles.badgeCancelled,
  exchange_requested: styles.badgeCancelled,
};

type FilterType = "all" | "pending" | "shipping" | "delivered" | "cancelled";

export default function AdminOrdersPage() {
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = filter === "all"
    ? mockOrders
    : mockOrders.filter((o) => o.status === filter);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>주문 관리</h1>

      <div className={styles.nav}>
        <Link href="/admin" className={styles.navLink}>대시보드</Link>
        <Link href="/admin/products" className={styles.navLink}>상품 관리</Link>
        <Link href="/admin/orders" className={`${styles.navLink} ${styles.navLinkActive}`}>주문 관리</Link>
        <Link href="/admin/coupons" className={styles.navLink}>쿠폰 관리</Link>
        <Link href="/admin/posts" className={styles.navLink}>게시판 관리</Link>
      </div>

      <div className={styles.toolbar}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["all", "pending", "shipping", "delivered", "cancelled"] as FilterType[]).map((f) => (
            <button
              key={f}
              className={`${styles.actionButton} ${filter === f ? styles.navLinkActive : ""}`}
              onClick={() => setFilter(f)}
              style={filter === f ? { background: "var(--color-primary)", color: "#fff", borderColor: "var(--color-primary)" } : {}}
            >
              {f === "all" ? "전체" : statusLabels[f as OrderStatus]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>주문번호</th>
              <th>일자</th>
              <th>고객</th>
              <th>상품</th>
              <th>금액</th>
              <th>상태</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.date}</td>
                <td>{order.customer}</td>
                <td>{order.product}</td>
                <td>{order.price}</td>
                <td>
                  <span className={`${styles.badge} ${statusStyles[order.status] || ""}`}>
                    {statusLabels[order.status]}
                  </span>
                </td>
                <td>
                  <select className={styles.formSelect} defaultValue={order.status} style={{ padding: "0.3rem 0.5rem", fontSize: "0.8rem" }}>
                    <option value="pending">주문 확인</option>
                    <option value="confirmed">주문 확정</option>
                    <option value="preparing">준비 중</option>
                    <option value="shipping">배송 중</option>
                    <option value="delivered">배송 완료</option>
                    <option value="cancelled">취소됨</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
