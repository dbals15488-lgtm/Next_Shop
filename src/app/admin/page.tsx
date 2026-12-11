"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getAllOrders } from "@/lib/services/orderService";
import { getProducts } from "@/lib/services/productService";
import type { Order, OrderStatus } from "@/types";
import styles from "./page.module.css";

const statusLabels: Record<string, string> = {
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
  shipping: styles.badgeShipping,
  delivered: styles.badgeDelivered,
  cancelled: styles.badgeCancelled,
};

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [orderData, productData] = await Promise.all([
        getAllOrders(),
        getProducts(),
      ]);
      setOrders(orderData);
      setProductCount(productData.length);
      setLoading(false);
    }
    load();
  }, []);

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.finalPrice, 0);

  const pendingCount = orders.filter((o) => o.status === "pending").length;

  const stats = [
    { label: "총 주문", value: `${orders.length}건` },
    { label: "총 매출", value: `${totalRevenue.toLocaleString()}원` },
    { label: "등록 상품", value: `${productCount}개` },
    { label: "미처리 주문", value: `${pendingCount}건` },
  ];

  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>관리자 대시보드</h1>

      <div className={styles.statGrid}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.statCard}>
            <div className={styles.statLabel}>{stat.label}</div>
            <div className={styles.statValue}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className={styles.dashboardGrid}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>최근 주문</div>
          {recentOrders.length === 0 ? (
            <p style={{ padding: 20, color: "#999", textAlign: "center" }}>주문이 없습니다</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>주문번호</th>
                    <th>상품</th>
                    <th>금액</th>
                    <th>상태</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id.slice(0, 12)}</td>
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
    </div>
  );
}
