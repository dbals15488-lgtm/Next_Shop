"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { getProducts } from "@/lib/services/productService";
import { seedProducts } from "@/lib/seed";
import ProductCard from "@/components/product/ProductCard";
import { useRecentStore } from "@/store/useRecentStore";
import type { Product } from "@/types";
import styles from "./page.module.css";

function useVisibleCount() {
  const [count, setCount] = useState(4);

  useEffect(() => {
    function update() {
      const w = window.innerWidth;
      setCount(w <= 768 ? 2 : w <= 1024 ? 3 : 4);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return count;
}

function CarouselSection({ title, linkHref, items }: { title: string; linkHref: string; items: React.ReactNode[] }) {
  const [offset, setOffset] = useState(0);
  const visibleCount = useVisibleCount();
  const maxOffset = Math.max(0, items.length - visibleCount);
  const clampedOffset = Math.min(offset, maxOffset);
  const hasPrev = clampedOffset > 0;
  const hasNext = clampedOffset < maxOffset;

  useEffect(() => {
    if (offset > maxOffset) setOffset(maxOffset);
  }, [offset, maxOffset]);

  return (
    <>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <div className={styles.sectionControls}>
          <Link href={linkHref} className={styles.sectionLink}>전체보기 →</Link>
          <div className={styles.carouselNav}>
            <button
              className={`${styles.carouselBtn} ${!hasPrev ? styles.carouselBtnDisabled : ""}`}
              onClick={() => setOffset((o) => Math.max(0, o - 1))}
              disabled={!hasPrev}
            >
              <Image src="https://img.icons8.com/?id=H7BgN38BQpxA&format=png&size=48" alt="이전" width={24} height={24} className={styles.carouselIcon} />
            </button>
            <button
              className={`${styles.carouselBtn} ${!hasNext ? styles.carouselBtnDisabled : ""}`}
              onClick={() => setOffset((o) => Math.min(maxOffset, o + 1))}
              disabled={!hasNext}
            >
              <Image src="https://img.icons8.com/?id=tcefkj4jmLp3&format=png&size=48" alt="다음" width={24} height={24} className={styles.carouselIcon} />
            </button>

          </div>
        </div>
      </div>
      <div className={styles.carouselViewport}>
        <div
          className={styles.carouselTrack}
          style={{ transform: `translateX(-${clampedOffset * (100 / visibleCount)}%)` }}
        >
          {items.map((item, i) => (
            <div key={i} className={styles.carouselItem}>
              {item}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function Home() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const recentItems = useRecentStore((state) => state.items).slice(0, 8);

  useEffect(() => {
    async function load() {
      await seedProducts();
      const data = await getProducts();
      setAllProducts(data);
    }
    load();
  }, []);

  const featured = useMemo(() => allProducts.slice(0, 8), [allProducts]);

  const recentProducts = useMemo<Product[]>(
    () =>
      recentItems
        .map((item) => allProducts.find((p) => p.id === item.productId))
        .filter((p): p is Product => p !== undefined),
    [allProducts, recentItems]
  );

  return (
    <div>
      {/* 히어로 배너 */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroBadge}>NEW ARRIVAL</span>
          <h1 className={styles.heroTitle}>NextShop</h1>
          <p className={styles.heroDesc}>
            트렌디한 패션 아이템을 만나보세요
          </p>
          <Link href="/products" className={styles.heroButton}>
            쇼핑하기
          </Link>
        </div>
      </section>

      {/* 추천 상품 */}
      <section className={styles.section}>
        <CarouselSection
          title="추천 상품"
          linkHref="/products"
          items={featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        />
      </section>

      {/* 최근 본 상품 */}
      {recentProducts.length > 0 && (
        <section className={styles.section} style={{ paddingTop: 0 }}>
          <CarouselSection
            title="최근 본 상품"
            linkHref="/recent"
            items={recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          />
        </section>
      )}
    </div>
  );
}
