import styles from "./Skeleton.module.css";

interface SkeletonProps {
  width?: string;
  height?: string;
  variant?: "text" | "card" | "circle";
}

export default function Skeleton({ width, height, variant = "text" }: SkeletonProps) {
  const variantClass = variant === "card" ? styles.card : variant === "circle" ? styles.circle : styles.text;

  return (
    <div
      className={`${styles.skeleton} ${variantClass}`}
      style={{ width, height }}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className={styles.skeletonCard}>
      <div className={`${styles.skeleton} ${styles.cardImage}`} />
      <div className={styles.cardBody}>
        <div className={`${styles.skeleton} ${styles.cardCategory}`} />
        <div className={`${styles.skeleton} ${styles.cardName}`} />
        <div className={`${styles.skeleton} ${styles.cardPrice}`} />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={styles.grid}>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className={styles.detailWrap}>
      <div className={`${styles.skeleton} ${styles.detailImage}`} />
      <div className={styles.detailInfo}>
        <div className={`${styles.skeleton} ${styles.detailCategory}`} />
        <div className={`${styles.skeleton} ${styles.detailName}`} />
        <div className={`${styles.skeleton} ${styles.detailPrice}`} />
        <div className={`${styles.skeleton} ${styles.detailOptions}`} />
        <div className={`${styles.skeleton} ${styles.detailOptions}`} />
        <div className={`${styles.skeleton} ${styles.detailBtn}`} />
      </div>
    </div>
  );
}
