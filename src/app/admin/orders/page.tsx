"use client";

import { useState, useEffect } from "react";
import { getAllOrders, updateOrderStatus } from "@/lib/services/orderService";
import type { Order, OrderStatus } from "@/types";
import styles from "../page.module.css";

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
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllOrders().then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, []);

  async function handleStatusChange(orderId: string, newStatus: OrderStatus) {
    await updateOrderStatus(orderId, newStatus);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  }

  const filtered = filter === "all"
    ? orders
    : orders.filter((o) => o.status === filter);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>주문 관리</h1>

      <div className={styles.toolbar}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {(["all", "pending", "shipping", "delivered", "cancelled"] as FilterType[]).map((f) => (
            <button
              key={f}
              className={styles.actionButton}
              onClick={() => setFilter(f)}
              style={filter === f ? { background: "var(--color-primary)", color: "#fff", borderColor: "var(--color-primary)" } : {}}
            >
              {f === "all" ? "전체" : statusLabels[f as OrderStatus]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: "center", padding: "40px 0", color: "#999" }}>주문이 없습니다</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>주문번호</th>
                <th>일자</th>
                <th>상품</th>
                <th>금액</th>
                <th>상태</th>
                <th>변경</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td>{order.id.slice(0, 12)}</td>
                  <td>{order.createdAt.slice(0, 10)}</td>
                  <td>{order.items[0]?.productName}{order.items.length > 1 && ` 외 ${order.items.length - 1}건`}</td>
                  <td>{order.finalPrice.toLocaleString()}원</td>
                  <td>
                    <span className={`${styles.badge} ${statusStyles[order.status] || ""}`}>
                      {statusLabels[order.status]}
                    </span>
                  </td>
                  <td>
                    <select
                      className={styles.formSelect}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      style={{ padding: "0.3rem 0.5rem", fontSize: "0.8rem" }}
                    >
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
      )}
    </div>
  );
}
