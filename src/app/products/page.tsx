"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { getProducts } from "@/lib/services/productService";
import { getMenus } from "@/lib/services/menuService";
import ProductCard from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/common/Skeleton";
import type { Product } from "@/types";
import styles from "./page.module.css";

type SortType = "latest" | "priceAsc" | "priceDesc" | "name";

const sortLabels: Record<SortType, string> = {
  latest: "최신순",
  priceAsc: "낮은 가격순",
  priceDesc: "높은 가격순",
  name: "이름순",
};

function ProductsList() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "전체";
  const queryParam = searchParams.get("q") ?? "";

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [products, setProducts] = useState<Product[]>([]);
  const [menuCategories, setMenuCategories] = useState<string[]>(["전체"]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(queryParam);
  const [sort, setSort] = useState<SortType>("latest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    setSearch(queryParam);
  }, [queryParam]);

  useEffect(() => {
    Promise.all([getProducts(), getMenus()]).then(([productData, menuData]) => {
      setProducts(productData);
      const cats = menuData
        .filter((m) => m.type === "product" && m.isActive)
        .map((m) => m.category || "전체");
      const unique = [...new Set(cats)];
      if (!unique.includes("전체")) unique.unshift("전체");
      setMenuCategories(unique);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    let result = products.filter((p) => {
      if (!p.exposureStart || !p.exposureEnd) return true;
      return p.exposureStart <= today && today <= p.exposureEnd;
    });

    if (selectedCategory !== "전체") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (search.trim()) {
      const keyword = search.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(keyword) ||
          p.description.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword)
      );
    }

    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    if (min > 0 || max < Infinity) {
      result = result.filter((p) => p.price >= min && p.price <= max);
    }

    switch (sort) {
      case "priceAsc":
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case "name":
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "latest":
      default:
        result = [...result].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    return result;
  }, [products, selectedCategory, search, sort, minPrice, maxPrice]);

  const PAGE_SIZE = 8;
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pagedProducts = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, search, sort, minPrice, maxPrice]);

  function handlePageChange(page: number) {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getPageNumbers(): (number | "...")[] {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
  }

  function handleResetPrice() {
    setMinPrice("");
    setMaxPrice("");
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>전체 상품</h1>

      {/* 검색바 */}
      <form onSubmit={handleSearch} className={styles.searchBar}>
        <svg className={styles.searchIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="상품명, 카테고리로 검색..."
        />
        {search && (
          <button type="button" className={styles.searchClear} onClick={() => setSearch("")}>
            ✕
          </button>
        )}
      </form>

      {/* 카테고리 필터 */}
      <div className={styles.filters}>
        {menuCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`${styles.filterBtn} ${selectedCategory === cat ? styles.filterBtnActive : ""}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 정렬 + 가격 필터 */}
      <div className={styles.toolbar}>
        <div className={styles.sortWrap}>
          {(Object.keys(sortLabels) as SortType[]).map((key) => (
            <button
              key={key}
              className={`${styles.sortBtn} ${sort === key ? styles.sortBtnActive : ""}`}
              onClick={() => setSort(key)}
            >
              {sortLabels[key]}
            </button>
          ))}
        </div>

        <div className={styles.priceFilter}>
          <input
            className={styles.priceInput}
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="최소"
            min={0}
          />
          <span className={styles.priceSep}>~</span>
          <input
            className={styles.priceInput}
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="최대"
            min={0}
          />
          <span className={styles.priceUnit}>원</span>
          {(minPrice || maxPrice) && (
            <button className={styles.priceReset} onClick={handleResetPrice}>초기화</button>
          )}
        </div>
      </div>

      <p className={styles.count}>
        {search.trim() && <span>&quot;{search.trim()}&quot; 검색 결과 · </span>}
        총 {filtered.length}개 상품
      </p>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>
          <p>검색 결과가 없습니다</p>
          <button className={styles.resetBtn} onClick={() => { setSearch(""); setSelectedCategory("전체"); handleResetPrice(); }}>
            전체 상품 보기
          </button>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {pagedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ‹
              </button>
              {getPageNumbers().map((page, i) =>
                page === "..." ? (
                  <span key={`dot-${i}`} className={styles.pageDots}>...</span>
                ) : (
                  <button
                    key={page}
                    className={`${styles.pageBtn} ${currentPage === page ? styles.pageBtnActive : ""}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                )
              )}
              <button
                className={styles.pageBtn}
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                ›
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className={styles.container}><ProductGridSkeleton count={8} /></div>}>
      <ProductsList />
    </Suspense>
  );
}
