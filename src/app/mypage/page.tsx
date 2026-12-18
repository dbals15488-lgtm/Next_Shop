"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { useWishStore } from "@/store/useWishStore";
import { getOrdersByUser, updateOrderStatus } from "@/lib/services/orderService";
import { getProducts } from "@/lib/services/productService";
import { seedOrders } from "@/lib/seed";
import ProductCard from "@/components/product/ProductCard";
import type { Order, OrderStatus, Product } from "@/types";
import styles from "./page.module.css";

type TabType = "orders" | "tracking" | "wishlist" | "coupons";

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
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((s) => s.user);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const wishItems = useWishStore((s) => s.items);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      await seedOrders(user.uid);
      const [orderData, productData] = await Promise.all([
        getOrdersByUser(user.uid),
        getProducts(),
      ]);
      setOrders(orderData);
      setAllProducts(productData);
      setLoading(false);
    }
    if (!isAuthLoading) {
      load();
    }
  }, [user, isAuthLoading]);

  const wishedProducts = allProducts.filter((p) => wishItems.includes(p.id));
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [claimModal, setClaimModal] = useState<{ order: Order; type: "return" | "exchange" } | null>(null);
  const [claimReason, setClaimReason] = useState("");
  const [claimDetail, setClaimDetail] = useState("");
  const [claimImages, setClaimImages] = useState<string[]>([]);
  const [claimSubmitting, setClaimSubmitting] = useState(false);

  const claimReasons = {
    return: ["단순 변심", "상품 불량/파손", "오배송", "상품 정보 상이"],
    exchange: ["사이즈 교환", "색상 교환", "상품 불량/파손", "오배송"],
  };

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    const newImages: string[] = [];
    Array.from(files).slice(0, 3 - claimImages.length).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        newImages.push(reader.result as string);
        if (newImages.length === Math.min(files.length, 3 - claimImages.length)) {
          setClaimImages((prev) => [...prev, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleClaimSubmit() {
    if (!claimModal || !claimReason) return;
    setClaimSubmitting(true);
    const newStatus: OrderStatus = claimModal.type === "return" ? "return_requested" : "exchange_requested";
    await updateOrderStatus(claimModal.order.id, newStatus);
    setOrders((prev) => prev.map((o) => o.id === claimModal.order.id ? { ...o, status: newStatus } : o));
    setClaimModal(null);
    setClaimReason("");
    setClaimDetail("");
    setClaimImages([]);
    setClaimSubmitting(false);
    alert(claimModal.type === "return" ? "반품 신청이 완료되었습니다." : "교환 신청이 완료되었습니다.");
  }

  async function handleCancelOrder(order: Order) {
    const reason = prompt("취소 사유를 입력해주세요:", "단순 변심");
    if (!reason) return;
    setCancellingId(order.id);
    try {
      if (order.paymentKey) {
        const res = await fetch("/api/payments/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentKey: order.paymentKey, cancelReason: reason }),
        });
        if (!res.ok) {
          const err = await res.json();
          alert(err.error || "결제 취소에 실패했습니다.");
          setCancellingId(null);
          return;
        }
      }
      await updateOrderStatus(order.id, "cancelled", undefined, reason);
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: "cancelled" as OrderStatus, userCancelReason: reason } : o));
      alert("주문이 취소되었습니다.");
    } catch {
      alert("주문 취소 중 오류가 발생했습니다.");
    }
    setCancellingId(null);
  }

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
          className={`${styles.tab} ${activeTab === "wishlist" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("wishlist")}
        >
          찜 목록{wishItems.length > 0 && ` (${wishItems.length})`}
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
                {order.adminNote && order.status === "cancelled" && (
                  <div className={styles.adminNoteBox}>
                    <span className={styles.adminNoteLabel}>처리 사유</span>
                    <span className={styles.adminNoteContent}>{order.adminNote}</span>
                  </div>
                )}
                <div className={styles.orderFooter}>
                  <p className={styles.orderPrice}>{formatPrice(order.finalPrice)}</p>
                  <div className={styles.orderBtns}>
                    {(order.status === "pending" || order.status === "confirmed") && (
                      <button
                        className={styles.cancelBtn}
                        onClick={() => handleCancelOrder(order)}
                        disabled={cancellingId === order.id}
                      >
                        {cancellingId === order.id ? "취소 중..." : "주문 취소"}
                      </button>
                    )}
                    {order.status === "delivered" && (
                      <>
                        <button className={styles.claimBtn} onClick={() => setClaimModal({ order, type: "exchange" })}>
                          교환 신청
                        </button>
                        <button className={styles.claimBtn} onClick={() => setClaimModal({ order, type: "return" })}>
                          반품 신청
                        </button>
                      </>
                    )}
                  </div>
                </div>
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

      {/* 찜 목록 탭 */}
      {activeTab === "wishlist" && (
        <div>
          {wishedProducts.length === 0 ? (
            <div className={styles.emptyTab}>찜한 상품이 없습니다</div>
          ) : (
            <div className={styles.wishGrid}>
              {wishedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 쿠폰함 탭 */}
      {activeTab === "coupons" && (
        <div className={styles.emptyTab}>
          보유 쿠폰이 없습니다
        </div>
      )}

      {/* 교환/반품 모달 */}
      {claimModal && (
        <div className={styles.modalOverlay} onClick={() => setClaimModal(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>
              {claimModal.type === "return" ? "반품 신청" : "교환 신청"}
            </h2>
            <p className={styles.modalProduct}>
              {claimModal.order.items[0].productName}
              {claimModal.order.items.length > 1 && ` 외 ${claimModal.order.items.length - 1}건`}
            </p>

            <div className={styles.modalField}>
              <label className={styles.modalLabel}>사유 선택</label>
              <div className={styles.reasonList}>
                {claimReasons[claimModal.type].map((reason) => (
                  <button
                    key={reason}
                    className={`${styles.reasonBtn} ${claimReason === reason ? styles.reasonBtnActive : ""}`}
                    onClick={() => setClaimReason(reason)}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.modalField}>
              <label className={styles.modalLabel}>상세 내용 (선택)</label>
              <textarea
                className={styles.modalTextarea}
                value={claimDetail}
                onChange={(e) => setClaimDetail(e.target.value)}
                placeholder="상세 사유를 입력해주세요"
                rows={3}
              />
            </div>

            <div className={styles.modalField}>
              <label className={styles.modalLabel}>사진 첨부 (최대 3장)</label>
              <div className={styles.imageUploadArea}>
                {claimImages.map((img, i) => (
                  <div key={i} className={styles.previewWrap}>
                    <img src={img} alt={`첨부 ${i + 1}`} className={styles.previewImg} />
                    <button
                      className={styles.previewRemove}
                      onClick={() => setClaimImages((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {claimImages.length < 3 && (
                  <label className={styles.imageUploadBtn}>
                    +
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className={styles.modalActions}>
              <button className={styles.modalCancelBtn} onClick={() => setClaimModal(null)}>
                취소
              </button>
              <button
                className={styles.modalSubmitBtn}
                onClick={handleClaimSubmit}
                disabled={!claimReason || claimSubmitting}
              >
                {claimSubmitting ? "처리 중..." : "신청하기"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
