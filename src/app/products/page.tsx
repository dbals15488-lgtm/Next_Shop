"use client";

import { useState } from "react";
import { mockProducts, categories } from "@/lib/mockData";
import ProductCard from "@/components/product/ProductCard";
import styles from "./page.module.css";

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState("전체");

  const filtered =
    selectedCategory === "전체"
      ? mockProducts
      : mockProducts.filter((p) => p.category === selectedCategory);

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

      <div className={styles.grid}>
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
