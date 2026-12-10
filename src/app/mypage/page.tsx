"use client";

import { useState } from "react";
import Link from "next/link";
import type { Order, OrderStatus } from "@/types";
import styles from "./page.module.css";

// 가짜 주문 데이터
const mockOrders: Order[] = [
  {
    id: "ORD-001",
    userId: "user1",
    items: [
      { productId: "1", productName: "오버핏 니트 가디건", thumbnail: "", optionId: "opt1", optionName: "블랙", subOptionId: "sub2", subOptionName: "M", price: 45000, quantity: 1 },
    ],
    totalPrice: 45000,
    discountAmount: 0,
    finalPrice: 45000,
    status: "shipping",
    paymentKey: "pay_001",
    address: { name: "홍길동", phone: "010-1234-5678", zipCode: "06234", address: "서울시 강남구", detailAddress: "101호" },
    createdAt: "2026-12-08",
    updatedAt: "2026-12-09",
  },
  {
    id: "ORD-002",
    userId: "user1",
    items: [
      { productId: "3", productName: "베이직 라운드 티셔츠", thumbnail: "", optionId: "opt4", optionName: "블랙", subOptionId: "sub10", subOptionName: "S", price: 15000, quantity: 2 },
    ],
    totalPrice: 30000,
    discountAmount: 0,
    finalPrice: 33000,
    status: "delivered",
    paymentKey: "pay_002",
    address: { name: "홍길동", phone: "010-1234-5678", zipCode: "06234", address: "서울시 강남구", detailAddress: "101호" },
    createdAt: "2026-12-01",
    updatedAt: "2026-12-05",
  },
  {
    id: "ORD-003",
    userId: "user1",
    items: [
      { productId: "5", productName: "레더 토트백", thumbnail: "", optionId: "opt9", optionName: "블랙", subOptionId: "sub19", subOptionName: "FREE", price: 68000, quantity: 1 },
    ],
    totalPrice: 68000,
    discountAmount: 0,
    finalPrice: 68000,
    status: "cancelled",
    paymentKey: "pay_003",
    address: { name: "홍길동", phone: "010-1234-5678", zipCode: "06234", address: "서울시 강남구", detailAddress: "101호" },
    createdAt: "2026-11-25",
    updatedAt: "2026-11-26",
  },
];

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

  // 나중에 Firebase Auth 연동 후 실제 로그인 체크
  const isLoggedIn = true;

  if (!isLoggedIn) {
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
          {mockOrders.map((order) => (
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
          ))}
        </div>
      )}

      {/* 배송추적 탭 */}
      {activeTab === "tracking" && (
        <div>
          {mockOrders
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
