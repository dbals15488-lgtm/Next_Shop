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
