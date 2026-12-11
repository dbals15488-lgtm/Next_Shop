"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { categories } from "@/lib/mockData";
import { getProducts } from "@/lib/services/productService";
import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/types";
import styles from "./page.module.css";

function ProductsList() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "전체";
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    getProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  const filtered =
    selectedCategory === "전체"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>전체 상품</h1>

      <div className={styles.filters}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`${styles.filterBtn} ${selectedCategory === cat ? styles.filterBtnActive : ""}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className={styles.count}>총 {filtered.length}개 상품</p>

      {loading ? (
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>
          상품을 불러오는 중...
        </p>
      ) : (
        <div className={styles.grid}>
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>상품을 불러오는 중...</p></div>}>
      <ProductsList />
    </Suspense>
  );
}
