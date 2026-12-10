import Link from "next/link";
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

  return (
    <Link href={`/products/${product.id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        <div className={styles.placeholder}>
          <div className={styles.placeholderIcon}>📷</div>
          <span className={styles.placeholderText}>No Image</span>
        </div>
        {soldOut && (
          <div className={styles.soldOutOverlay}>
            <span className={styles.soldOutText}>SOLD OUT</span>
          </div>
        )}
      </div>
      <div className={styles.info}>
        <p className={styles.category}>{product.category}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.price}>
          {product.price.toLocaleString()}
          <span className={styles.priceWon}>원</span>
        </p>
      </div>
    </Link>
  );
}
