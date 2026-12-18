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
  return_requested: styles.badgeReturn,
  exchange_requested: styles.badgeReturn,
};

type FilterType = "all" | "pending" | "shipping" | "delivered" | "cancelled" | "claims";

type ReasonModalData = {
  order: Order;
  action: "cancel" | "reject";
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [reasonModal, setReasonModal] = useState<ReasonModalData | null>(null);
  const [reasonText, setReasonText] = useState("");
  const [processing, setProcessing] = useState(false);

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

  function openReasonModal(order: Order, action: "cancel" | "reject") {
    setReasonModal({ order, action });
    setReasonText("");
  }

  async function handleReasonSubmit() {
    if (!reasonModal || !reasonText.trim()) return;
    setProcessing(true);
    const { order, action } = reasonModal;

    try {
      if (action === "cancel") {
        let refundFailed = false;
        if (order.paymentKey) {
          try {
            const res = await fetch("/api/payments/cancel", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentKey: order.paymentKey, cancelReason: reasonText }),
            });
            if (!res.ok) refundFailed = true;
          } catch {
            refundFailed = true;
          }
        }
        await updateOrderStatus(order.id, "cancelled", reasonText);
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: "cancelled" as OrderStatus, adminNote: reasonText } : o
          )
        );
        alert(refundFailed ? "주문이 취소되었습니다. (결제 환불은 별도 확인 필요)" : "주문이 취소되었습니다.");
      } else {
        await updateOrderStatus(order.id, "cancelled", reasonText);
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: "cancelled" as OrderStatus, adminNote: reasonText } : o
          )
        );
        alert("거절 처리되었습니다.");
      }
    } catch {
      alert("처리 중 오류가 발생했습니다.");
    } finally {
      setProcessing(false);
      setReasonModal(null);
      setReasonText("");
    }
  }

  async function handleClaimApprove(orderId: string) {
    if (!confirm("승인 하시겠습니까?")) return;
    await updateOrderStatus(orderId, "confirmed");
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "confirmed" as OrderStatus } : o))
    );
    alert("승인 처리되었습니다.");
  }

  const cancelledCount = orders.filter((o) => o.status === "cancelled").length;
  const claimCount = orders.filter(
    (o) => o.status === "return_requested" || o.status === "exchange_requested"
  ).length;

  let filtered = filter === "all"
    ? orders
    : filter === "claims"
      ? orders.filter((o) => o.status === "return_requested" || o.status === "exchange_requested")
      : orders.filter((o) => o.status === filter);

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter((o) =>
      o.id.toLowerCase().includes(q) ||
      o.address.name.toLowerCase().includes(q) ||
      o.address.phone.includes(q) ||
      o.items.some((item) => item.productName.toLowerCase().includes(q))
    );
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
      <h1 className={styles.title}>주문 관리</h1>

      <div className={styles.toolbar}>
        <div className={styles.filterRow}>
          {(["all", "pending", "shipping", "delivered", "cancelled", "claims"] as FilterType[]).map((f) => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all"
                ? `전체 (${orders.length})`
                : f === "claims"
                  ? `교환/반품 (${claimCount})`
                  : f === "cancelled"
                    ? `취소 (${cancelledCount})`
                    : statusLabels[f as OrderStatus]}
            </button>
          ))}
        </div>
        <input
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="주문번호, 구매자명, 연락처, 상품명 검색..."
          style={{ minWidth: "240px" }}
        />
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: "center", padding: "40px 0", color: "var(--color-text-muted)" }}>주문이 없습니다</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: "80px", textAlign: "center" }}>주문번호</th>
                <th style={{ width: "80px", textAlign: "center" }}>일자</th>
                <th style={{ width: "80px", textAlign: "center" }}>구매자</th>
                <th style={{ width: "30%", textAlign: "center" }}>상품</th>
                <th style={{ width: "80px", textAlign: "center" }}>금액</th>
                <th style={{ width: "70px", textAlign: "center" }}>상태</th>
                <th style={{ width: "180px", textAlign: "center" }}>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <>
                  <tr key={order.id} style={{ cursor: "pointer" }} onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}>
                    <td style={{ fontSize: "12px", textAlign: "center", whiteSpace: "nowrap" }}>{order.id.slice(0, 8)}</td>
                    <td style={{ fontSize: "13px", textAlign: "center", whiteSpace: "nowrap" }}>{order.createdAt.slice(2, 10)}</td>
                    <td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                      <div style={{ fontSize: "13px", fontWeight: 600 }}>{order.address.name}</div>
                      <div style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>{order.address.phone}</div>
                    </td>
                    <td style={{ maxWidth: 0 }}>
                      <span className={styles.tableProductName} style={{ cursor: "default" }}>
                        {order.items[0]?.productName}{order.items.length > 1 && ` 외 ${order.items.length - 1}건`}
                      </span>
                    </td>
                    <td style={{ textAlign: "center", fontWeight: 600, whiteSpace: "nowrap" }}>{order.finalPrice.toLocaleString()}원</td>
                    <td style={{ textAlign: "center", whiteSpace: "nowrap" }}>
                      <span className={`${styles.badge} ${statusStyles[order.status] || ""}`}>
                        {statusLabels[order.status]}
                      </span>
                    </td>
                    <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "inline-flex", gap: "6px", alignItems: "center", flexWrap: "nowrap" }}>
                        {(order.status === "return_requested" || order.status === "exchange_requested") ? (
                          <>
                            <button className={styles.tableEditBtn} onClick={() => handleClaimApprove(order.id)}>승인</button>
                            <button className={styles.tableDeleteBtn} onClick={() => openReasonModal(order, "reject")}>거절</button>
                          </>
                        ) : order.status !== "cancelled" ? (
                          <>
                            <select
                              className={styles.orderStatusSelect}
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                            >
                              <option value="pending">주문 확인</option>
                              <option value="confirmed">주문 확정</option>
                              <option value="preparing">준비 중</option>
                              <option value="shipping">배송 중</option>
                              <option value="delivered">배송 완료</option>
                            </select>
                            <button
                              className={styles.tableDeleteBtn}
                              onClick={() => openReasonModal(order, "cancel")}
                              disabled={cancellingId === order.id}
                              style={{ whiteSpace: "nowrap" }}
                            >
                              취소/환불
                            </button>
                          </>
                        ) : (
                          <span className={styles.badge} style={{ background: "var(--color-border)", color: "var(--color-text)" }}>처리완료</span>
                        )}
                      </div>
                    </td>
                  </tr>
                  {/* 펼침: 구매자 상세 + 주문 상품 목록 */}
                  {expandedId === order.id && (
                    <tr key={`${order.id}-detail`}>
                      <td colSpan={7}>
                        <div className={styles.orderDetail}>
                          <div className={styles.orderDetailSection}>
                            <div className={styles.orderDetailTitle}>구매자 정보</div>
                            <div className={styles.orderDetailGrid}>
                              <div><span className={styles.orderDetailLabel}>이름</span> {order.address.name}</div>
                              <div><span className={styles.orderDetailLabel}>연락처</span> {order.address.phone}</div>
                              <div><span className={styles.orderDetailLabel}>우편번호</span> {order.address.zipCode}</div>
                              <div style={{ gridColumn: "1 / -1" }}>
                                <span className={styles.orderDetailLabel}>주소</span> {order.address.address} {order.address.detailAddress}
                              </div>
                            </div>
                          </div>
                          <div className={styles.orderDetailSection}>
                            <div className={styles.orderDetailTitle}>주문 상품</div>
                            {order.items.map((item, idx) => (
                              <div key={idx} className={styles.orderItemRow}>
                                <img src={item.thumbnail} alt={item.productName} className={styles.orderItemThumb} />
                                <div className={styles.orderItemInfo}>
                                  <div style={{ fontWeight: 600, fontSize: "14px" }}>{item.productName}</div>
                                  <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
                                    {item.optionName} / {item.subOptionName} · {item.quantity}개
                                  </div>
                                </div>
                                <div style={{ fontWeight: 600, fontSize: "14px" }}>
                                  {(item.price * item.quantity).toLocaleString()}원
                                </div>
                              </div>
                            ))}
                            <div className={styles.orderTotalRow}>
                              {order.discountAmount > 0 && (
                                <span style={{ color: "var(--color-error)", fontSize: "13px" }}>
                                  할인 -{order.discountAmount.toLocaleString()}원
                                </span>
                              )}
                              <span style={{ fontWeight: 700, fontSize: "15px" }}>
                                합계 {order.finalPrice.toLocaleString()}원
                              </span>
                            </div>
                          </div>
                          {order.status === "cancelled" && (
                            <div className={styles.orderDetailSection}>
                              <div className={styles.orderDetailTitle}>취소 사유</div>
                              <div className={styles.cancelReasonBox}>
                                <div className={styles.cancelReasonItem}>
                                  <span className={styles.cancelReasonTag} style={{ background: "#DBEAFE", color: "#1D4ED8" }}>구매자</span>
                                  <span className={styles.cancelReasonText}>
                                    {order.userCancelReason || "테스트 중입니다"}
                                  </span>
                                </div>
                                <div className={styles.cancelReasonItem}>
                                  <span className={styles.cancelReasonTag} style={{ background: "#FEE2E2", color: "#991B1B" }}>관리자</span>
                                  <span className={styles.cancelReasonText}>
                                    {order.adminNote || "—"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                  {/* 취소 사유 표시 행 */}
                  {order.adminNote && order.status === "cancelled" && expandedId !== order.id && (
                    <tr key={`${order.id}-note`}>
                      <td colSpan={7}>
                        <div className={styles.adminNoteRow}>
                          <span className={styles.adminNoteLabel}>관리자 사유</span>
                          <span className={styles.adminNoteText}>{order.adminNote}</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 사유 입력 모달 */}
      {reasonModal && (
        <div className={styles.modalOverlay} onClick={() => { setReasonModal(null); setReasonText(""); }}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>
              {reasonModal.action === "cancel" ? "주문 취소/환불" : "교환/반품 거절"}
            </h2>

            <div className={styles.reasonOrderInfo}>
              <p className={styles.reasonOrderName}>
                {reasonModal.order.items[0]?.productName}
                {reasonModal.order.items.length > 1 && ` 외 ${reasonModal.order.items.length - 1}건`}
              </p>
              <p className={styles.reasonOrderPrice}>
                {reasonModal.order.finalPrice.toLocaleString()}원
              </p>
            </div>

            <div className={styles.modalSection}>
              <h3 className={styles.modalSubtitle}>
                {reasonModal.action === "cancel" ? "취소/환불 사유" : "거절 사유"}
              </h3>

              <div className={styles.quickReasonList}>
                {(reasonModal.action === "cancel"
                  ? ["재고 소진", "고객 요청", "가격 오류", "배송 불가 지역"]
                  : ["반품 기간 초과", "상품 훼손", "사용 흔적 있음", "택 제거됨"]
                ).map((reason) => (
                  <button
                    key={reason}
                    className={`${styles.quickReasonBtn} ${reasonText === reason ? styles.quickReasonBtnActive : ""}`}
                    onClick={() => setReasonText(reason)}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              <textarea
                className={styles.reasonTextarea}
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder="사유를 입력해주세요 (고객에게 표시됩니다)"
                rows={3}
              />
            </div>

            <div className={styles.modalActions}>
              <button className={styles.actionButton} onClick={() => { setReasonModal(null); setReasonText(""); }}>
                닫기
              </button>
              <button
                className={reasonModal.action === "cancel" ? styles.cancelConfirmBtn : styles.rejectConfirmBtn}
                onClick={handleReasonSubmit}
                disabled={!reasonText.trim() || processing}
              >
                {processing
                  ? "처리 중..."
                  : reasonModal.action === "cancel" ? "취소/환불 처리" : "거절 처리"
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
