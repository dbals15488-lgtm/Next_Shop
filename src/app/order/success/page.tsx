"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { addOrder } from "@/lib/services/orderService";
import type { Address } from "@/types";
import styles from "../page.module.css";

function SuccessContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const processed = useRef(false);

  const items = useCartStore((s) => s.items);
  const getTotalPrice = useCartStore((s) => s.getTotalPrice);
  const clearCart = useCartStore((s) => s.clearCart);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    async function confirm() {
      const paymentKey = searchParams.get("paymentKey");
      const orderId = searchParams.get("orderId");
      const amount = searchParams.get("amount");

      if (!paymentKey || !orderId || !amount) {
        setErrorMsg("결제 정보가 올바르지 않습니다.");
        setStatus("error");
        return;
      }

      try {
        const res = await fetch("/api/payments/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error ?? "결제 승인 실패");
        }

        const savedAddress = sessionStorage.getItem("orderAddress");
        const address: Address = savedAddress
          ? JSON.parse(savedAddress)
          : { name: "", phone: "", zipCode: "", address: "", detailAddress: "" };

        const totalPrice = getTotalPrice();
        const shippingFee = totalPrice >= 50000 ? 0 : 3000;

        await addOrder({
          userId: user?.uid ?? "guest",
          items: [...items],
          totalPrice,
          discountAmount: 0,
          finalPrice: totalPrice + shippingFee,
          status: "pending",
          paymentKey,
          address,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });

        clearCart();
        sessionStorage.removeItem("orderAddress");
        setStatus("success");
      } catch (err: unknown) {
        const error = err as { message?: string };
        setErrorMsg(error.message ?? "결제 처리 중 오류가 발생했습니다.");
        setStatus("error");
      }
    }

    confirm();
  }, []);

  if (status === "loading") {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>결제 확인 중...</div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>⚠️</p>
          <p style={{ marginBottom: 8, fontWeight: 600, fontSize: 18, color: "var(--color-error)" }}>결제 실패</p>
          <p style={{ marginBottom: 24 }}>{errorMsg}</p>
          <Link href="/cart" style={{ color: "var(--color-primary)", fontWeight: 600 }}>장바구니로 돌아가기</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.empty}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>🎉</p>
        <p style={{ marginBottom: 8, fontWeight: 700, fontSize: 22, color: "var(--color-text)" }}>주문이 완료되었습니다!</p>
        <p style={{ marginBottom: 24, color: "var(--color-text-secondary)" }}>주문 내역은 마이페이지에서 확인할 수 있습니다.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Link href="/mypage" style={{ padding: "12px 28px", background: "var(--color-primary)", color: "#fff", borderRadius: 10, fontWeight: 600, fontSize: 14 }}>주문 내역 보기</Link>
          <Link href="/products" style={{ padding: "12px 28px", border: "1px solid var(--color-border)", borderRadius: 10, fontWeight: 600, fontSize: 14, color: "var(--color-text)" }}>쇼핑 계속하기</Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className={styles.container}><div className={styles.empty}>결제 확인 중...</div></div>}>
      <SuccessContent />
    </Suspense>
  );
}
