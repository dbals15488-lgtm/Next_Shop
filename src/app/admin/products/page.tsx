"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getProducts, deleteProduct } from "@/lib/services/productService";
import { getMenus } from "@/lib/services/menuService";
import type { Product } from "@/types";
import styles from "../page.module.css";

function getTotalStock(product: Product): number {
  return product.options.reduce(
    (sum, opt) => sum + opt.subOptions.reduce((s, sub) => s + sub.stock, 0),
    0
  );
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [menuCategories, setMenuCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts(), getMenus()]).then(([productData, menuData]) => {
      setProducts(productData);
      const cats = menuData
        .filter((m) => m.type === "product" && m.isActive && m.category)
        .map((m) => m.category!);
      setMenuCategories(cats);
      setLoading(false);
    });
  }, []);

  async function handleDelete(e: React.MouseEvent, id: string, name: string) {
    e.stopPropagation();
    if (!confirm(`"${name}" 상품을 삭제하시겠습니까?`)) return;
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  const allCats = new Set([...menuCategories, ...products.map((p) => p.category)]);
  const categories = ["all", ...allCats];
  const filtered = products
    .filter((p) => categoryFilter === "all" || p.category === categoryFilter)
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>상품 관리</h1>
        <button className={styles.headerAddBtn} onClick={() => router.push("/admin/products/new")}>
          <span className={styles.btnIcon}>📦</span> 상품 등록
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.filterRow}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`${styles.filterBtn} ${categoryFilter === cat ? styles.filterBtnActive : ""}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat === "all" ? `전체 (${products.length})` : `${cat} (${products.filter((p) => p.category === cat).length})`}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="상품명 검색..."
        />
        <span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>{filtered.length}개 상품</span>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: "80px", textAlign: "center" }}>이미지</th>
              <th style={{ width: "30%", textAlign: "center" }}>상품명</th>
              <th style={{ textAlign: "center" }}>카테고리</th>
              <th style={{ textAlign: "center" }}>가격</th>
              <th style={{ textAlign: "center" }}>총 재고</th>
              <th style={{ textAlign: "center" }}>노출 기간</th>
              <th style={{ textAlign: "center" }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id}>
                <td>
                  <img src={product.thumbnail} alt={product.name} className={styles.tableThumbnail} />
                </td>
                <td style={{ maxWidth: 0 }}>
                  <span
                    className={styles.tableProductName}
                    onClick={() => router.push(`/admin/products/${product.id}/preview`)}
                  >
                    {product.name}
                  </span>
                </td>
                <td style={{ textAlign: "center" }}>
                  <span className={styles.badge} style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
                    {product.category}
                  </span>
                </td>
                <td style={{ textAlign: "center" }}>{product.price.toLocaleString()}원</td>
                <td style={{ textAlign: "center" }}>
                  <span className={getTotalStock(product) === 0 ? styles.stockZero : ""}>
                    {getTotalStock(product)}개
                  </span>
                </td>
                <td style={{ textAlign: "center", fontSize: "13px" }}>
                  {product.exposureStart && product.exposureEnd
                    ? `${product.exposureStart.slice(5)} ~ ${product.exposureEnd.slice(5)}`
                    : "상시"}
                </td>
                <td style={{ textAlign: "center" }}>
                  <div style={{ display: "inline-flex", gap: "8px", flexWrap: "nowrap" }}>
                    <button className={styles.tableEditBtn} onClick={(e) => { e.stopPropagation(); router.push(`/admin/products/${product.id}`); }}>수정</button>
                    <button className={styles.tableDeleteBtn} onClick={(e) => handleDelete(e, product.id, product.name)}>삭제</button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: "40px 0", color: "var(--color-text-muted)" }}>상품이 없습니다</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
