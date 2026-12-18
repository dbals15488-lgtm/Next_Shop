"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getAllOrders } from "@/lib/services/orderService";
import { getProducts } from "@/lib/services/productService";
import type { Order, OrderStatus, Product } from "@/types";
import styles from "./page.module.css";

const statusLabels: Record<string, string> = {
  pending: "대기",
  confirmed: "확정",
  preparing: "준비",
  shipping: "배송중",
  delivered: "완료",
  cancelled: "취소",
  return_requested: "반품",
  exchange_requested: "교환",
};

const statusColors: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#8b5cf6",
  preparing: "#6366f1",
  shipping: "#3b82f6",
  delivered: "#22c55e",
  cancelled: "#ef4444",
  return_requested: "#f97316",
  exchange_requested: "#ec4899",
};

const statusStyles: Record<string, string> = {
  pending: styles.badgePending,
  shipping: styles.badgeShipping,
  delivered: styles.badgeDelivered,
  cancelled: styles.badgeCancelled,
};

type PeriodTab = "daily" | "monthly" | "yearly";

function groupByPeriod(orders: Order[], period: PeriodTab) {
  const map = new Map<string, { count: number; revenue: number }>();
  for (const o of orders) {
    let key: string;
    const d = o.createdAt.slice(0, 10);
    if (period === "daily") key = d;
    else if (period === "monthly") key = d.slice(0, 7);
    else key = d.slice(0, 4);

    const prev = map.get(key) || { count: 0, revenue: 0 };
    prev.count += 1;
    if (o.status !== "cancelled") prev.revenue += o.finalPrice;
    map.set(key, prev);
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

function getCategoryRevenue(orders: Order[], products: Product[]) {
  const productMap = new Map<string, string>();
  for (const p of products) productMap.set(p.id, p.category);

  const map = new Map<string, number>();
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    for (const item of o.items) {
      const cat = productMap.get(item.productId) || "기타";
      map.set(cat, (map.get(cat) || 0) + item.price * item.quantity);
    }
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderPeriod, setOrderPeriod] = useState<PeriodTab>("monthly");

  useEffect(() => {
    async function load() {
      const [orderData, productData] = await Promise.all([
        getAllOrders(),
        getProducts(),
      ]);
      setOrders(orderData);
      setProducts(productData);
      setLoading(false);
    }
    load();
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.finalPrice, 0);

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const cancelledCount = orders.filter((o) => o.status === "cancelled").length;
  const claimCount = orders.filter(
    (o) => o.status === "return_requested" || o.status === "exchange_requested"
  ).length;

  const stats = [
    { label: "총 주문", value: `${orders.length}건`, icon: "📦", href: "#orders" },
    { label: "총 매출", value: `${totalRevenue.toLocaleString()}원`, icon: "💰", href: "#sales" },
    { label: "등록 상품", value: `${products.length}개`, icon: "🏷️", href: "/admin/products" },
    { label: "미처리", value: `${pendingCount}건`, icon: "⏳", alert: pendingCount > 0, href: "/admin/orders" },
    { label: "취소", value: `${cancelledCount}건`, icon: "❌", alert: cancelledCount > 0, href: "/admin/orders" },
    { label: "교환/반품", value: `${claimCount}건`, icon: "🔄", alert: claimCount > 0, href: "/admin/orders" },
  ];

  const statusCounts: Record<string, number> = {};
  for (const o of orders) {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  }
  const maxCount = Math.max(1, ...Object.values(statusCounts));

  const orderData = groupByPeriod(orders, orderPeriod);
  const categoryRevenue = getCategoryRevenue(orders, products);
  const maxCatRevenue = Math.max(1, ...categoryRevenue.map((c) => c[1]));

  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  const periodLabels: Record<PeriodTab, string> = { daily: "일별", monthly: "월별", yearly: "연도별" };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>관리자 대시보드</h1>

      {/* 통계 카드 */}
      <div className={styles.statGrid}>
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`${styles.statCard} ${"alert" in stat && stat.alert ? styles.statCardAlert : ""}`}
            style={{ textDecoration: "none" }}
          >
            <div className={styles.statIcon}>{stat.icon}</div>
            <div className={styles.statLabel}>{stat.label}</div>
            <div className={styles.statValue}>{stat.value}</div>
          </Link>
        ))}
      </div>

      {/* 주문 현황 + 최근 주문 */}
      <div className={styles.dashboardGrid}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>주문 현황</div>
          <div className={styles.chartArea}>
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className={styles.chartRow}>
                <span className={styles.chartLabel}>{statusLabels[status] || status}</span>
                <div className={styles.chartBarWrap}>
                  <div
                    className={styles.chartBar}
                    style={{
                      width: `${(count / maxCount) * 100}%`,
                      background: statusColors[status] || "#6c63ff",
                    }}
                  />
                </div>
                <span className={styles.chartCount}>{count}</span>
              </div>
            ))}
            {Object.keys(statusCounts).length === 0 && (
              <p style={{ textAlign: "center", padding: "20px 0", color: "var(--color-text-muted)" }}>데이터 없음</p>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>최근 주문</div>
            <Link href="/admin/orders" className={styles.cardLink}>전체보기 →</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p style={{ padding: 20, color: "var(--color-text-muted)", textAlign: "center" }}>주문이 없습니다</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>상품</th>
                    <th>금액</th>
                    <th>상태</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.items[0]?.productName}{order.items.length > 1 && ` 외 ${order.items.length - 1}건`}</td>
                      <td>{order.finalPrice.toLocaleString()}원</td>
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
          )}
        </div>
      </div>

      {/* 주문 통계 */}
      <div id="orders" className={styles.section} style={{ marginTop: "32px" }}>
        <div className={styles.cardHeader}>
          <div className={styles.sectionTitle}>주문 통계</div>
          <div className={styles.filterRow}>
            {(["daily", "monthly", "yearly"] as PeriodTab[]).map((p) => (
              <button
                key={p}
                className={`${styles.filterBtn} ${orderPeriod === p ? styles.filterBtnActive : ""}`}
                onClick={() => setOrderPeriod(p)}
              >
                {periodLabels[p]}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.card}>
          {orderData.length === 0 ? (
            <p style={{ padding: 20, color: "var(--color-text-muted)", textAlign: "center" }}>데이터 없음</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>기간</th>
                    <th>주문 건수</th>
                    <th>매출</th>
                  </tr>
                </thead>
                <tbody>
                  {orderData.slice(0, 12).map(([key, data]) => (
                    <tr key={key}>
                      <td>{key}</td>
                      <td>{data.count}건</td>
                      <td>{data.revenue.toLocaleString()}원</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 매출 요약 */}
      <div className={styles.section} style={{ marginTop: "32px" }}>
        <div className={styles.cardHeader}>
          <div className={styles.sectionTitle}>매출 요약</div>
          <Link href="/admin/sales" className={styles.cardLink}>상세보기 →</Link>
        </div>
        <div className={styles.dashboardGrid}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>카테고리별 매출</div>
            <div className={styles.chartArea}>
              {categoryRevenue.map(([cat, revenue]) => (
                <div key={cat} className={styles.chartRow}>
                  <span className={styles.chartLabel} style={{ width: "60px" }}>{cat}</span>
                  <div className={styles.chartBarWrap}>
                    <div
                      className={styles.chartBar}
                      style={{ width: `${(revenue / maxCatRevenue) * 100}%`, background: "#22c55e" }}
                    />
                  </div>
                  <span className={styles.chartCount} style={{ width: "auto", minWidth: "60px" }}>
                    {revenue.toLocaleString()}
                  </span>
                </div>
              ))}
              {categoryRevenue.length === 0 && (
                <p style={{ textAlign: "center", padding: "20px 0", color: "var(--color-text-muted)" }}>데이터 없음</p>
              )}
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>최근 매출 추이</div>
            <div className={styles.chartArea}>
              {orderData.slice(0, 5).map(([key, data]) => {
                const maxRevenue = Math.max(1, ...orderData.slice(0, 5).map((d) => d[1].revenue));
                return (
                  <div key={key} className={styles.chartRow}>
                    <span className={styles.chartLabel} style={{ width: "80px" }}>{key}</span>
                    <div className={styles.chartBarWrap}>
                      <div className={styles.chartBar} style={{ width: `${(data.revenue / maxRevenue) * 100}%`, background: "#6366f1" }} />
                    </div>
                    <span className={styles.chartCount} style={{ width: "auto", minWidth: "60px" }}>
                      {data.revenue.toLocaleString()}
                    </span>
                  </div>
                );
              })}
              {orderData.length === 0 && (
                <p style={{ textAlign: "center", padding: "20px 0", color: "var(--color-text-muted)" }}>데이터 없음</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
