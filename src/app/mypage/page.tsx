"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { getOrdersByUser } from "@/lib/services/orderService";
import { seedOrders } from "@/lib/seed";
import type { Order, OrderStatus } from "@/types";
import styles from "./page.module.css";

type TabType = "orders" | "tracking" | "coupons";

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

const statusStyleMap: Record<string, string> = {
  pending: styles.statusPending,
  confirmed: styles.statusPending,
  preparing: styles.statusPending,
  shipping: styles.statusShipping,
  delivered: styles.statusDelivered,
  cancelled: styles.statusCancelled,
  return_requested: styles.statusCancelled,
  exchange_requested: styles.statusCancelled,
};

const trackingSteps = ["주문확인", "준비중", "배송중", "배송완료"];
const statusToStep: Record<string, number> = {
  pending: 0,
  confirmed: 0,
  preparing: 1,
  shipping: 2,
  delivered: 3,
};

function formatPrice(price: number): string {
  return price.toLocaleString() + "원";
}

export default function MyPage() {
  const [activeTab, setActiveTab] = useState<TabType>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((s) => s.user);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      await seedOrders(user.uid);
      const data = await getOrdersByUser(user.uid);
      setOrders(data);
      setLoading(false);
    }
    if (!isAuthLoading) {
      load();
    }
  }, [user, isAuthLoading]);

  if (isAuthLoading || loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>로딩 중...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.notLoggedIn}>
          <p className={styles.notLoggedInText}>로그인이 필요합니다</p>
          <Link href="/auth/login" className={styles.loginLink}>로그인</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>마이페이지</h1>

      {/* 프로필 카드 */}
      <div className={styles.profileCard}>
        <div className={styles.profileAvatar}>
          {user.name.charAt(0)}
        </div>
        <div className={styles.profileInfo}>
          <p className={styles.profileName}>{user.name}</p>
          <p className={styles.profileEmail}>{user.email}</p>
          <p className={styles.profileDate}>가입일: {user.createdAt ? new Date(user.createdAt).toLocaleDateString("ko-KR") : "-"}</p>
        </div>
        <Link href="/mypage/edit" className={styles.editProfileBtn}>
          정보 수정
        </Link>
      </div>

      {/* 탭 메뉴 */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "orders" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          주문내역
        </button>
        <button
          className={`${styles.tab} ${activeTab === "tracking" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("tracking")}
        >
          배송추적
        </button>
        <button
          className={`${styles.tab} ${activeTab === "coupons" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("coupons")}
        >
          쿠폰함
        </button>
      </div>

      {/* 주문내역 탭 */}
      {activeTab === "orders" && (
        <div>
          {orders.length === 0 ? (
            <div className={styles.emptyTab}>주문 내역이 없습니다</div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className={styles.orderCard}>
                <div className={styles.orderHeader}>
                  <span className={styles.orderDate}>{order.createdAt} · {order.id}</span>
                  <span className={`${styles.orderStatus} ${statusStyleMap[order.status] || ""}`}>
                    {statusLabels[order.status]}
                  </span>
                </div>
                <p className={styles.orderItems}>
                  {order.items[0].productName}
                  {order.items.length > 1 && ` 외 ${order.items.length - 1}건`}
                  {" "}({order.items[0].optionName}/{order.items[0].subOptionName})
                </p>
                <p className={styles.orderPrice}>{formatPrice(order.finalPrice)}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* 배송추적 탭 */}
      {activeTab === "tracking" && (
        <div>
          {orders
            .filter((o) => o.status !== "cancelled" && o.status !== "return_requested" && o.status !== "exchange_requested")
            .map((order) => {
              const currentStep = statusToStep[order.status] ?? 0;
              return (
                <div key={order.id} className={styles.orderCard}>
                  <p className={styles.orderItems}>
                    {order.items[0].productName} · {order.id}
                  </p>
                  <div className={styles.trackingBar}>
                    {trackingSteps.map((step, i) => (
                      <div key={step} className={styles.trackingSegment} style={{ flex: i < trackingSteps.length - 1 ? 1 : "none" }}>
                        <div className={`${styles.trackingStep} ${i <= currentStep ? styles.trackingStepActive : ""}`}>
                          <div className={`${styles.trackingDot} ${i <= currentStep ? styles.trackingDotActive : ""}`} />
                          <span className={styles.trackingLabel}>{step}</span>
                        </div>
                        {i < trackingSteps.length - 1 && (
                          <div className={`${styles.trackingLine} ${i < currentStep ? styles.trackingLineActive : ""}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* 쿠폰함 탭 */}
      {activeTab === "coupons" && (
        <div className={styles.emptyTab}>
          보유 쿠폰이 없습니다
        </div>
      )}
    </div>
  );
}
