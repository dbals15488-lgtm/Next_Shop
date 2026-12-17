"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import type { Address } from "@/types";
import styles from "./page.module.css";

interface FormErrors {
  name?: string;
  phone?: string;
  zipCode?: string;
  address?: string;
  detailAddress?: string;
}

declare global {
  interface Window {
    daum: {
      Postcode: new (config: {
        oncomplete: (data: { zonecode: string; roadAddress: string; jibunAddress: string }) => void;
      }) => { open: () => void };
    };
  }
}

const CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!;

function formatPhone(value: string): string {
  const numbers = value.replace(/\D/g, "").slice(0, 11);
  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
  return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
}

export default function OrderPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const getTotalPrice = useCartStore((s) => s.getTotalPrice);
  const [paying, setPaying] = useState(false);

  const [address, setAddress] = useState<Address>({
    name: "",
    phone: "",
    zipCode: "",
    address: "",
    detailAddress: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  function formatPrice(price: number): string {
    return price.toLocaleString() + "원";
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    if (name === "phone") {
      setAddress((prev) => ({ ...prev, phone: formatPhone(value) }));
    } else {
      setAddress((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleSearchAddress() {
    const script = document.createElement("script");
    script.src = "//t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
    script.onload = () => {
      new window.daum.Postcode({
        oncomplete(data) {
          setAddress((prev) => ({
            ...prev,
            zipCode: data.zonecode,
            address: data.roadAddress || data.jibunAddress,
          }));
          setErrors((prev) => ({ ...prev, zipCode: undefined, address: undefined }));
        },
      }).open();
    };

    if (window.daum?.Postcode) {
      new window.daum.Postcode({
        oncomplete(data) {
          setAddress((prev) => ({
            ...prev,
            zipCode: data.zonecode,
            address: data.roadAddress || data.jibunAddress,
          }));
          setErrors((prev) => ({ ...prev, zipCode: undefined, address: undefined }));
        },
      }).open();
    } else {
      document.head.appendChild(script);
    }
  }

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!address.name.trim()) newErrors.name = "이름을 입력해주세요";
    if (!address.phone.trim()) {
      newErrors.phone = "전화번호를 입력해주세요";
    } else if (!/^01[016789]-\d{3,4}-\d{4}$/.test(address.phone.trim())) {
      newErrors.phone = "올바른 전화번호 형식이 아닙니다";
    }
    if (!address.zipCode.trim()) newErrors.zipCode = "주소를 검색해주세요";
    if (!address.address.trim()) newErrors.address = "주소를 검색해주세요";
    if (!address.detailAddress.trim()) newErrors.detailAddress = "상세주소를 입력해주세요";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handlePayment() {
    if (!validate()) return;
    if (paying) return;
    setPaying(true);

    try {
      const orderId = `order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const orderName = items.length === 1
        ? items[0].productName
        : `${items[0].productName} 외 ${items.length - 1}건`;

      const totalPrice = getTotalPrice();
      const shippingFee = totalPrice >= 50000 ? 0 : 3000;
      const finalPrice = totalPrice + shippingFee;

      sessionStorage.setItem("orderAddress", JSON.stringify(address));

      const tossPayments = await loadTossPayments(CLIENT_KEY);
      const payment = tossPayments.payment({ customerKey: user?.uid ?? "guest" });

      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: finalPrice },
        orderId,
        orderName,
        customerEmail: user?.email,
        customerName: user?.name ?? address.name,
        successUrl: `${window.location.origin}/order/success`,
        failUrl: `${window.location.origin}/order/fail`,
      });
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      console.error("토스 결제 에러:", err);
      if (error.code === "USER_CANCEL") {
        // 사용자가 결제 취소
      } else {
        alert(`결제 에러: ${error.code ?? "코드 없음"} - ${error.message ?? "메시지 없음"}`);
      }
    } finally {
      setPaying(false);
    }
  }

  const totalPrice = getTotalPrice();
  const shippingFee = totalPrice >= 50000 ? 0 : 3000;
  const finalPrice = totalPrice + shippingFee;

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
        <div className={styles.formSection}>
          <h2 className={styles.sectionTitle}>배송 정보</h2>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>수령인 <span className={styles.required}>*</span></label>
            <input type="text" name="name" value={address.name} onChange={handleChange} placeholder="이름을 입력하세요" className={`${styles.input} ${errors.name ? styles.inputError : ""}`} />
            {errors.name && <p className={styles.errorMsg}>{errors.name}</p>}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>전화번호 <span className={styles.required}>*</span></label>
            <input type="tel" name="phone" value={address.phone} onChange={handleChange} placeholder="010-1234-5678" className={`${styles.input} ${errors.phone ? styles.inputError : ""}`} />
            {errors.phone && <p className={styles.errorMsg}>{errors.phone}</p>}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>주소 <span className={styles.required}>*</span></label>
            <div className={styles.addressRow}>
              <input type="text" name="zipCode" value={address.zipCode} readOnly placeholder="우편번호" className={`${styles.input} ${styles.zipInput} ${errors.zipCode ? styles.inputError : ""}`} />
              <button type="button" className={styles.addressBtn} onClick={handleSearchAddress}>주소 검색</button>
            </div>
            <input type="text" name="address" value={address.address} readOnly placeholder="주소 검색 버튼을 눌러주세요" className={`${styles.input} ${styles.addressInput} ${errors.address ? styles.inputError : ""}`} />
            {(errors.zipCode || errors.address) && <p className={styles.errorMsg}>{errors.zipCode || errors.address}</p>}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>상세주소 <span className={styles.required}>*</span></label>
            <input type="text" name="detailAddress" value={address.detailAddress} onChange={handleChange} placeholder="동/호수 등 상세주소를 입력하세요" className={`${styles.input} ${errors.detailAddress ? styles.inputError : ""}`} />
            {errors.detailAddress && <p className={styles.errorMsg}>{errors.detailAddress}</p>}
          </div>

          <div className={styles.orderItems}>
            <h2 className={styles.sectionTitle}>주문 상품</h2>
            {items.map((item) => (
              <div key={`${item.productId}-${item.optionId}-${item.subOptionId}`} className={styles.orderItem}>
                <div className={styles.orderItemLeft}>
                  <span className={styles.orderItemName}>{item.productName}</span>
                  <span className={styles.orderItemOption}>({item.optionName}/{item.subOptionName})</span>
                  <span className={styles.orderItemQty}>x{item.quantity}</span>
                </div>
                <span className={styles.orderItemPrice}>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.summary}>
          <h2 className={styles.summaryTitle}>결제 금액</h2>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>상품 금액</span>
            <span className={styles.summaryValue}>{formatPrice(totalPrice)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>배송비</span>
            <span className={styles.summaryValue}>{shippingFee === 0 ? "무료" : formatPrice(shippingFee)}</span>
          </div>
          <div className={styles.summaryTotal}>
            <span className={styles.summaryTotalLabel}>총 결제 금액</span>
            <span className={styles.summaryTotalValue}>{formatPrice(finalPrice)}</span>
          </div>
          <button className={`${styles.payBtn} ${paying ? styles.payBtnDisabled : ""}`} onClick={handlePayment} disabled={paying}>
            {paying ? "결제 진행 중..." : `${formatPrice(finalPrice)} 결제하기`}
          </button>
        </div>
      </div>
    </div>
  );
}
