"use client";

import Link from "next/link";
import styles from "./page.module.css";

const stats = [
  { label: "오늘 주문", value: "12건", change: "+3", up: true },
  { label: "오늘 매출", value: "845,000원", change: "+12%", up: true },
  { label: "신규 가입", value: "5명", change: "+2", up: true },
  { label: "미처리 문의", value: "3건", change: "-1", up: false },
];

const recentOrders = [
  { id: "ORD-012", customer: "김민수", product: "오버핏 니트 가디건", price: "45,000원", status: "pending" },
  { id: "ORD-011", customer: "이지은", product: "베이직 라운드 티셔츠 외 1건", price: "63,000원", status: "shipping" },
  { id: "ORD-010", customer: "박서준", product: "레더 토트백", price: "68,000원", status: "delivered" },
  { id: "ORD-009", customer: "최유진", product: "슬림핏 데님 팬츠", price: "52,000원", status: "cancelled" },
];

const statusLabels: Record<string, string> = {
  pending: "주문 확인",
  shipping: "배송 중",
  delivered: "배송 완료",
  cancelled: "취소됨",
};

const statusStyles: Record<string, string> = {
  pending: styles.badgePending,
  shipping: styles.badgeShipping,
  delivered: styles.badgeDelivered,
  cancelled: styles.badgeCancelled,
};

export default function AdminPage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>관리자 대시보드</h1>

      <div className={styles.nav}>
        <Link href="/admin" className={`${styles.navLink} ${styles.navLinkActive}`}>대시보드</Link>
        <Link href="/admin/products" className={styles.navLink}>상품 관리</Link>
        <Link href="/admin/orders" className={styles.navLink}>주문 관리</Link>
        <Link href="/admin/coupons" className={styles.navLink}>쿠폰 관리</Link>
        <Link href="/admin/posts" className={styles.navLink}>게시판 관리</Link>
      </div>

      <div className={styles.statGrid}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.statCard}>
            <div className={styles.statLabel}>{stat.label}</div>
            <div className={styles.statValue}>{stat.value}</div>
            <div className={`${styles.statChange} ${stat.up ? styles.statUp : styles.statDown}`}>
              {stat.change}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.dashboardGrid}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>최근 주문</div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>주문번호</th>
                  <th>고객</th>
                  <th>상품</th>
                  <th>금액</th>
                  <th>상태</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td>{order.price}</td>
                    <td>
                      <span className={`${styles.badge} ${statusStyles[order.status] || ""}`}>
                        {statusLabels[order.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>매출 현황</div>
          <div className={styles.chartPlaceholder}>
            차트 영역 (Chart.js 연동 예정)
          </div>
        </div>
      </div>
    </div>
  );
}
