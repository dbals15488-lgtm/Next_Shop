"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/useCartStore";
import type { Address } from "@/types";
import styles from "./page.module.css";

// ── 유효성 검사에 쓰는 에러 타입 ──
interface FormErrors {
  name?: string;
  phone?: string;
  zipCode?: string;
  address?: string;
  detailAddress?: string;
}

export default function OrderPage() {
  const router = useRouter();

  // ── 장바구니 데이터 ──
  const items = useCartStore((state) => state.items);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);
  const clearCart = useCartStore((state) => state.clearCart);

  // ── 배송지 입력 상태 ──
  const [address, setAddress] = useState<Address>({
    name: "",
    phone: "",
    zipCode: "",
    address: "",
    detailAddress: "",
  });

  // ── 에러 메시지 상태 ──
  const [errors, setErrors] = useState<FormErrors>({});

  // 가격 포맷
  function formatPrice(price: number): string {
    return price.toLocaleString() + "원";
  }

  // ── input 값 변경 처리 ──
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));

    // 입력하면 해당 필드의 에러 메시지 삭제
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  // ── 유효성 검사 ──
  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!address.name.trim()) {
      newErrors.name = "이름을 입력해주세요";
    }

    if (!address.phone.trim()) {
      newErrors.phone = "전화번호를 입력해주세요";
    } else if (!/^01[016789]-?\d{3,4}-?\d{4}$/.test(address.phone.trim())) {
      newErrors.phone = "올바른 전화번호 형식이 아닙니다";
    }

    if (!address.zipCode.trim()) {
      newErrors.zipCode = "우편번호를 입력해주세요";
    }

    if (!address.address.trim()) {
      newErrors.address = "주소를 입력해주세요";
    }

    if (!address.detailAddress.trim()) {
      newErrors.detailAddress = "상세주소를 입력해주세요";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ── 결제하기 버튼 클릭 ──
  function handlePayment() {
    if (!validate()) return;

    // 나중에 여기에 토스페이먼츠 결제 연동이 들어감
    alert("결제 기능은 토스페이먼츠 연동 후 사용 가능합니다!");
  }

  // 배송비 계산
  const totalPrice = getTotalPrice();
  const shippingFee = totalPrice >= 50000 ? 0 : 3000;
  const finalPrice = totalPrice + shippingFee;

  // ── 장바구니가 비어있으면 ──
  if (items.length === 0) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>주문서</h1>
        <p className={styles.empty}>주문할 상품이 없습니다</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>주문서</h1>

      <div className={styles.layout}>
        {/* ── 왼쪽: 배송지 입력 ── */}
        <div className={styles.formSection}>
          <h2 className={styles.sectionTitle}>배송 정보</h2>

          {/* 이름 */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              수령인 <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="name"
              value={address.name}
              onChange={handleChange}
              placeholder="이름을 입력하세요"
              className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
            />
            {errors.name && <p className={styles.errorMsg}>{errors.name}</p>}
          </div>

          {/* 전화번호 */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              전화번호 <span className={styles.required}>*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={address.phone}
              onChange={handleChange}
              placeholder="010-1234-5678"
              className={`${styles.input} ${errors.phone ? styles.inputError : ""}`}
            />
            {errors.phone && <p className={styles.errorMsg}>{errors.phone}</p>}
          </div>

          {/* 우편번호 */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              우편번호 <span className={styles.required}>*</span>
            </label>
            <div className={styles.addressRow}>
              <input
                type="text"
                name="zipCode"
                value={address.zipCode}
                onChange={handleChange}
                placeholder="우편번호"
                className={`${styles.input} ${errors.zipCode ? styles.inputError : ""}`}
                readOnly
              />
              <button
                type="button"
                className={styles.addressBtn}
                onClick={() => alert("카카오 주소 API는 추후 연동됩니다!")}
              >
                주소 검색
              </button>
            </div>
            {errors.zipCode && <p className={styles.errorMsg}>{errors.zipCode}</p>}
          </div>

          {/* 주소 */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              주소 <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="address"
              value={address.address}
              onChange={handleChange}
              placeholder="기본 주소"
              className={`${styles.input} ${errors.address ? styles.inputError : ""}`}
              readOnly
            />
            {errors.address && <p className={styles.errorMsg}>{errors.address}</p>}
          </div>

          {/* 상세주소 */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              상세주소 <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="detailAddress"
              value={address.detailAddress}
              onChange={handleChange}
              placeholder="상세주소를 입력하세요"
              className={`${styles.input} ${errors.detailAddress ? styles.inputError : ""}`}
            />
            {errors.detailAddress && (
              <p className={styles.errorMsg}>{errors.detailAddress}</p>
            )}
          </div>

          {/* 주문 상품 목록 */}
          <div className={styles.orderItems}>
            <h2 className={styles.sectionTitle}>주문 상품</h2>
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.optionId}-${item.subOptionId}`}
                className={styles.orderItem}
              >
                <div className={styles.orderItemLeft}>
                  <span className={styles.orderItemName}>{item.productName}</span>
                  <span className={styles.orderItemOption}>
                    ({item.optionName}/{item.subOptionName})
                  </span>
                  <span className={styles.orderItemQty}>x{item.quantity}</span>
                </div>
                <span className={styles.orderItemPrice}>
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── 오른쪽: 결제 요약 ── */}
        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>결제 금액</h2>

          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>상품 금액</span>
            <span className={styles.summaryValue}>{formatPrice(totalPrice)}</span>
          </div>

          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>배송비</span>
            <span className={styles.summaryValue}>
              {shippingFee === 0 ? "무료" : formatPrice(shippingFee)}
            </span>
          </div>

          <div className={styles.summaryTotal}>
            <span className={styles.summaryTotalLabel}>총 결제 금액</span>
            <span className={styles.summaryTotalValue}>
              {formatPrice(finalPrice)}
            </span>
          </div>

          <button
            className={styles.payBtn}
            onClick={handlePayment}
          >
            {formatPrice(finalPrice)} 결제하기
          </button>
        </div>
      </div>
    </div>
  );
}
