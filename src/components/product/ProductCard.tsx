"use client";

import Link from "next/link";
import Image from "next/image";
import { useWishStore } from "@/store/useWishStore";
import type { Product } from "@/types";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  product: Product;
}

function isSoldOut(product: Product): boolean {
  return product.options.every((opt) =>
    opt.subOptions.every((sub) => sub.stock === 0)
  );
}

export default function ProductCard({ product }: ProductCardProps) {
  const soldOut = isSoldOut(product);
  const wished = useWishStore((s) => s.has(product.id));
  const toggleWish = useWishStore((s) => s.toggle);

  return (
    <div className={styles.card}>
      <Link href={`/products/${product.id}`} className={styles.imageWrap}>
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className={styles.productImage}
        />
        {soldOut && (
          <div className={styles.soldOutOverlay}>
            <span className={styles.soldOutText}>SOLD OUT</span>
          </div>
        )}
        <button
          className={`${styles.wishBtn} ${wished ? styles.wishBtnActive : ""}`}
          onClick={(e) => { e.preventDefault(); toggleWish(product.id); }}
          aria-label="찜하기"
        >
          {wished ? "♥" : "♡"}
        </button>
      </Link>
      <Link href={`/products/${product.id}`} className={styles.info}>
        <p className={styles.category}>{product.category}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.price}>
          {product.price.toLocaleString()}
          <span className={styles.priceWon}>원</span>
        </p>
      </Link>
    </div>
  );
}
