"use client";

import { useState, useEffect } from "react";
import { useRecentStore } from "@/store/useRecentStore";
import { getProducts } from "@/lib/services/productService";
import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/types";
import styles from "../products/page.module.css";

export default function RecentPage() {
  const recentItems = useRecentStore((s) => s.items);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (recentItems.length === 0) {
      setLoading(false);
      return;
    }
    getProducts().then((all) => {
      const recentIds = recentItems.map((r) => r.productId);
      const matched = recentIds
        .map((id) => all.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined);
      setProducts(matched);
      setLoading(false);
    });
  }, [recentItems]);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>최근 본 상품</h1>
      <p className={styles.count}>총 {products.length}개 상품</p>

      {loading ? (
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>
          불러오는 중...
        </p>
      ) : products.length === 0 ? (
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>
          최근 본 상품이 없습니다
        </p>
      ) : (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
