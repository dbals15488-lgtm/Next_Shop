"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import styles from "./page.module.css";

export default function CartPage() {
  // ── Zustand 스토어에서 장바구니 데이터와 함수들 꺼내기 ──
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);
  const getTotalCount = useCartStore((state) => state.getTotalCount);

  // ── "전체 비우기" 확인 모달 상태 ──
  const [showModal, setShowModal] = useState(false);

  // 가격 포맷 함수
  function formatPrice(price: number): string {
    return price.toLocaleString() + "원";
  }

  // ── 장바구니가 비어있을 때 ──
  if (items.length === 0) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>장바구니</h1>
        <div className={styles.empty}>
          <p className={styles.emptyIcon}>🛒</p>
          <p className={styles.emptyText}>장바구니가 비어있습니다</p>
          <Link href="/products" className={styles.emptyLink}>
            쇼핑하러 가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>장바구니 ({getTotalCount()}개)</h1>

      <div className={styles.layout}>
        {/* ── 왼쪽: 상품 목록 ── */}
        <div className={styles.itemList}>
          {/* 전체 비우기 버튼 */}
          <button
            className={styles.clearBtn}
            onClick={() => setShowModal(true)}
          >
            전체 비우기
          </button>

          {/* 각 상품 아이템 */}
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.optionId}-${item.subOptionId}`}
              className={styles.item}
            >
              {/* 상품 이미지 */}
              <div className={styles.itemImage}>📷</div>

              {/* 상품 정보 */}
              <div className={styles.itemInfo}>
                <div className={styles.itemNameRow}>
                  <p className={styles.itemName}>{item.productName}</p>
                  <Link href={`/products/${item.productId}`} className={styles.viewProductBtn}>
                    상품보기
                  </Link>
                </div>
                <p className={styles.itemOption}>
                  {item.optionName} / {item.subOptionName}
                </p>

                <div className={styles.itemBottom}>
                  {/* 수량 조절 */}
                  <div className={styles.quantityWrap}>
                    <button
                      className={styles.quantityBtn}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.optionId,
                          item.subOptionId,
                          item.quantity - 1
                        )
                      }
                    >
                      −
                    </button>
                    <span className={styles.quantityNum}>{item.quantity}</span>
                    <button
                      className={styles.quantityBtn}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.optionId,
                          item.subOptionId,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  {/* 가격 */}
                  <span className={styles.itemPrice}>
                    {formatPrice(item.price * item.quantity)}
                  </span>

                  {/* 삭제 */}
                  <button
                    className={styles.removeBtn}
                    onClick={() =>
                      removeItem(item.productId, item.optionId, item.subOptionId)
                    }
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── 오른쪽: 주문 요약 ── */}
        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>주문 요약</h2>

          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>상품 금액</span>
            <span className={styles.summaryValue}>
              {formatPrice(getTotalPrice())}
            </span>
          </div>

          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>배송비</span>
            <span className={styles.summaryValue}>
              {getTotalPrice() >= 50000 ? "무료" : formatPrice(3000)}
            </span>
          </div>

          <div className={styles.summaryTotal}>
            <span className={styles.summaryTotalLabel}>총 결제 금액</span>
            <span className={styles.summaryTotalValue}>
              {formatPrice(
                getTotalPrice() + (getTotalPrice() >= 50000 ? 0 : 3000)
              )}
            </span>
          </div>

          <Link href="/order" className={styles.orderBtn}>
            주문하기
          </Link>
        </div>
      </div>

      {/* ── 전체 비우기 확인 모달 ── */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <p className={styles.modalText}>
              장바구니를 비우시겠습니까?
            </p>
            <div className={styles.modalActions}>
              <button
                className={styles.modalCancel}
                onClick={() => setShowModal(false)}
              >
                취소
              </button>
              <button
                className={styles.modalConfirm}
                onClick={() => {
                  clearCart();
                  setShowModal(false);
                }}
              >
                비우기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
