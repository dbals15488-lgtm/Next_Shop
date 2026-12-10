"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProductById } from "@/lib/services/productService";
import { useCartStore } from "@/store/useCartStore";
import { useRecentStore } from "@/store/useRecentStore";
import type { Product, ProductOption, SubOption, Review } from "@/types";
import styles from "./page.module.css";

function ProductDetail() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<ProductOption | null>(null);
  const [selectedSub, setSelectedSub] = useState<SubOption | null>(null);
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((state) => state.addItem);
  const addRecent = useRecentStore((state) => state.addItem);

  useEffect(() => {
    getProductById(productId).then((data) => {
      setProduct(data);
      setLoading(false);
      if (data) {
        addRecent({ productId: data.id, productName: data.name, thumbnail: data.thumbnail, price: data.price, category: data.category });
      }
    });
  }, [productId]);

  if (loading) {
    return <div className={styles.container}><p>로딩 중...</p></div>;
  }

  if (!product) {
    return <div className={styles.container}><p>상품을 찾을 수 없습니다.</p></div>;
  }

  function handleOptionClick(option: ProductOption) {
    setSelectedOption(option);
    setSelectedSub(null);
    setQuantity(1);
  }

  function handleSubClick(sub: SubOption) {
    if (sub.stock === 0) return;
    setSelectedSub(sub);
    setQuantity(1);
  }

  function handleQuantityChange(delta: number) {
    const next = quantity + delta;
    if (next < 1) return;
    if (selectedSub && next > selectedSub.stock) return;
    setQuantity(next);
  }

  function handleAddToCart() {
    if (!selectedOption || !selectedSub || !product) return;

    addItem({
      productId: product.id,
      productName: product.name,
      thumbnail: product.thumbnail,
      optionId: selectedOption.id,
      optionName: selectedOption.name,
      subOptionId: selectedSub.id,
      subOptionName: selectedSub.name,
      price: product.price + selectedSub.price,
      quantity,
    });

    alert("장바구니에 담았습니다!");
  }

  function handleBuyNow() {
    if (!selectedOption || !selectedSub) return;
    handleAddToCart();
    router.push("/cart");
  }

  const mockReviews: Review[] = [
    { id: "r1", userId: "u1", userName: "김민수", productId: productId, rating: 5, content: "색감도 좋고 따뜻해요! 강추합니다.", createdAt: "2026-12-05" },
    { id: "r2", userId: "u2", userName: "이지은", productId: productId, rating: 4, content: "핏이 예쁘네요. 한 사이즈 업 추천!", createdAt: "2026-12-03" },
  ];

  const isReady = selectedOption !== null && selectedSub !== null;

  function formatPrice(price: number): string {
    return price.toLocaleString() + "원";
  }

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.imageSection}>
          <div className={styles.mainImage}>📷</div>
        </div>

        <div className={styles.infoSection}>
          <p className={styles.category}>{product.category}</p>
          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>

          <div className={styles.optionGroup}>
            <p className={styles.optionLabel}>색상</p>
            <div className={styles.optionButtons}>
              {product.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleOptionClick(opt)}
                  className={`${styles.optionBtn} ${selectedOption?.id === opt.id ? styles.optionBtnActive : ""}`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>

          {selectedOption && (
            <div className={styles.optionGroup}>
              <p className={styles.optionLabel}>사이즈</p>
              <div className={styles.optionButtons}>
                {selectedOption.subOptions.map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => handleSubClick(sub)}
                    className={`${styles.optionBtn} ${selectedSub?.id === sub.id ? styles.optionBtnActive : ""} ${sub.stock === 0 ? styles.optionBtnDisabled : ""}`}
                  >
                    {sub.name}
                    {sub.stock === 0 && " (품절)"}
                  </button>
                ))}
              </div>

              {selectedSub && (
                <p className={`${styles.stockInfo} ${selectedSub.stock <= 5 ? styles.stockLow : ""}`}>
                  {selectedSub.stock <= 5
                    ? `⚠️ 남은 수량: ${selectedSub.stock}개`
                    : `남은 수량: ${selectedSub.stock}개`}
                </p>
              )}
            </div>
          )}

          {isReady && (
            <div className={styles.quantityWrap}>
              <button className={styles.quantityBtn} onClick={() => handleQuantityChange(-1)}>−</button>
              <span className={styles.quantityNum}>{quantity}</span>
              <button className={styles.quantityBtn} onClick={() => handleQuantityChange(1)}>+</button>
            </div>
          )}

          <div className={styles.actions}>
            <button className={`${styles.cartBtn} ${!isReady ? styles.btnDisabled : ""}`} onClick={handleAddToCart} disabled={!isReady}>
              장바구니
            </button>
            <button className={`${styles.buyBtn} ${!isReady ? styles.btnDisabled : ""}`} onClick={handleBuyNow} disabled={!isReady}>
              바로 구매
            </button>
          </div>
        </div>
      </div>

      <div className={styles.description}>
        <h2 className={styles.descTitle}>상품 정보</h2>
        <p className={styles.descText}>{product.description}</p>
      </div>

      <div className={styles.reviewSection}>
        <h2 className={styles.descTitle}>리뷰 ({mockReviews.length})</h2>
        {mockReviews.map((review) => (
          <div key={review.id} className={styles.reviewCard}>
            <div className={styles.reviewHeader}>
              <span className={styles.reviewAuthor}>{review.userName}</span>
              <span className={styles.reviewRating}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
              <span className={styles.reviewDate}>{review.createdAt}</span>
            </div>
            <p className={styles.reviewContent}>{review.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className={styles.container}>로딩 중...</div>}>
      <ProductDetail />
    </Suspense>
  );
}
