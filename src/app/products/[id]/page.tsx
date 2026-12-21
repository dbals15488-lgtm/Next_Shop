"use client";

import { Suspense, useState, useEffect } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { getProductById } from "@/lib/services/productService";
import { getOrdersByUser, getFrequentlyBoughtWith } from "@/lib/services/orderService";
import { getProducts } from "@/lib/services/productService";
import { getReviewsByProduct, addReview, deleteReview, hasUserReviewed } from "@/lib/services/reviewService";
import { uploadReviewImage } from "@/lib/services/storageService";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { useRecentStore } from "@/store/useRecentStore";
import { useWishStore } from "@/store/useWishStore";
import { ProductDetailSkeleton } from "@/components/common/Skeleton";
import type { Product, ProductOption, SubOption, Review } from "@/types";
import styles from "./page.module.css";

function maskName(name: string): string {
  if (name.length <= 2) return name[0] + "***";
  return name.slice(0, 2) + "***";
}

function ProductDetail() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const user = useAuthStore((s) => s.user);
  const addItem = useCartStore((s) => s.addItem);
  const addRecent = useRecentStore((s) => s.addItem);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const wished = useWishStore((s) => s.has(productId));
  const toggleWish = useWishStore((s) => s.toggle);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<ProductOption | null>(null);
  const [selectedSub, setSelectedSub] = useState<SubOption | null>(null);
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const [reviewImagePreviews, setReviewImagePreviews] = useState<string[]>([]);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [restockRequested, setRestockRequested] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function load() {
      const data = await getProductById(productId);
      setProduct(data);
      setLoading(false);
      if (data) {
        addRecent({ productId: data.id, productName: data.name, thumbnail: data.thumbnail, price: data.price, category: data.category });
      }
      const reviewData = await getReviewsByProduct(productId);
      setReviews(reviewData);

      const boughtWithIds = await getFrequentlyBoughtWith(productId);
      const allProducts = await getProducts();
      if (boughtWithIds.length > 0) {
        const matched = boughtWithIds
          .map((id) => allProducts.find((p) => p.id === id))
          .filter((p): p is Product => p !== undefined);
        setRecommendedProducts(matched);
      } else if (data) {
        const sameCat = allProducts
          .filter((p) => p.category === data.category && p.id !== productId)
          .slice(0, 4);
        setRecommendedProducts(sameCat);
      }
    }
    load();
  }, [productId]);

  useEffect(() => {
    async function checkPurchase() {
      if (!user) return;
      const orders = await getOrdersByUser(user.uid);
      const purchased = orders.some(
        (o) => (o.status === "delivered" || o.status === "confirmed") && o.items.some((item) => item.productId === productId)
      );
      setHasPurchased(purchased);
      const reviewed = await hasUserReviewed(productId, user.uid);
      setAlreadyReviewed(reviewed);
    }
    checkPurchase();
  }, [user, productId]);

  if (loading) {
    return <ProductDetailSkeleton />;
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

  function handleReviewImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    const newFiles = Array.from(files).slice(0, 5 - reviewImages.length);
    const updatedFiles = [...reviewImages, ...newFiles];
    setReviewImages(updatedFiles);

    const newPreviews = newFiles.map((f) => URL.createObjectURL(f));
    setReviewImagePreviews((prev) => [...prev, ...newPreviews]);
    e.target.value = "";
  }

  function handleRemoveReviewImage(index: number) {
    URL.revokeObjectURL(reviewImagePreviews[index]);
    setReviewImages((prev) => prev.filter((_, i) => i !== index));
    setReviewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmitReview() {
    if (!user || !reviewContent.trim()) return;
    setSubmittingReview(true);

    const imageUrls: string[] = [];
    for (const file of reviewImages) {
      const url = await uploadReviewImage(productId, file);
      imageUrls.push(url);
    }

    const now = new Date().toISOString().slice(0, 10);
    const reviewData: Omit<Review, "id"> = {
      userId: user.uid,
      userName: user.email?.split("@")[0] || "익명",
      productId,
      rating: reviewRating,
      content: reviewContent.trim(),
      ...(imageUrls.length > 0 ? { images: imageUrls } : {}),
      createdAt: now,
    };
    const newId = await addReview(reviewData);
    setReviews((prev) => [{ id: newId, ...reviewData }, ...prev]);
    setAlreadyReviewed(true);
    setShowReviewForm(false);
    setReviewContent("");
    setReviewImages([]);
    reviewImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setReviewImagePreviews([]);
    setSubmittingReview(false);
  }

  async function handleDeleteReview(reviewId: string) {
    if (!confirm("리뷰를 삭제하시겠습니까?")) return;
    await deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    setAlreadyReviewed(false);
  }

  const isReady = selectedOption !== null && selectedSub !== null;
  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const isSoldOut = product.options.every((opt) => opt.subOptions.every((sub) => sub.stock === 0));

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <div className={styles.imageSection}>
          <div className={styles.mainImage}>
            <Image
              src={product.thumbnail}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 500px"
              priority
              className={styles.detailImage}
            />
          </div>
        </div>

        <div className={styles.infoSection}>
          <p className={styles.category}>{product.category}</p>
          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.price}>{product.price.toLocaleString()}원</p>

          {reviews.length > 0 && (
            <div className={styles.ratingRow}>
              <span className={styles.reviewRating}>{"★".repeat(Math.round(avgRating))}{"☆".repeat(5 - Math.round(avgRating))}</span>
              <span className={styles.ratingText}>{avgRating.toFixed(1)} ({reviews.length}개 리뷰)</span>
            </div>
          )}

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
                    ? `남은 수량: ${selectedSub.stock}개`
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
            <button
              className={`${styles.wishDetailBtn} ${wished ? styles.wishDetailBtnActive : ""}`}
              onClick={() => toggleWish(productId)}
            >
              {wished ? "♥" : "♡"}
            </button>
            {isSoldOut ? (
              <button
                className={styles.restockBtn}
                onClick={() => setRestockRequested(true)}
                disabled={restockRequested}
              >
                {restockRequested ? "알림 신청 완료 ✓" : "재입고 알림 신청"}
              </button>
            ) : (
              <>
                <button className={`${styles.cartBtn} ${!isReady ? styles.btnDisabled : ""}`} onClick={handleAddToCart} disabled={!isReady}>
                  장바구니
                </button>
                <button className={`${styles.buyBtn} ${!isReady ? styles.btnDisabled : ""}`} onClick={handleBuyNow} disabled={!isReady}>
                  바로 구매
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className={styles.description}>
        <h2 className={styles.descTitle}>상품 정보</h2>
        <div className={styles.descText} dangerouslySetInnerHTML={{ __html: product.description }} />
        {product.detailImages && product.detailImages.length > 0 && (
          <div className={styles.detailImagesSection}>
            {product.detailImages.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`${product.name} 상세 ${idx + 1}`}
                className={styles.detailImg}
                loading="lazy"
              />
            ))}
          </div>
        )}
      </div>

      {/* 리뷰 섹션 */}
      <div className={styles.reviewSection}>
        <div className={styles.reviewSectionHeader}>
          <h2 className={styles.descTitle}>리뷰 ({reviews.length})</h2>
          {user && (isAdmin() || hasPurchased) && !alreadyReviewed && (
            <button className={styles.writeReviewBtn} onClick={() => setShowReviewForm(!showReviewForm)}>
              {showReviewForm ? "취소" : "리뷰 작성"}
            </button>
          )}
        </div>

        {!user && (
          <p className={styles.reviewNotice}>리뷰를 작성하려면 로그인 후 해당 상품을 구매해주세요.</p>
        )}
        {user && !hasPurchased && reviews.length === 0 && (
          <p className={styles.reviewNotice}>구매 확정된 상품에 대해서만 리뷰를 작성할 수 있습니다.</p>
        )}

        {showReviewForm && (
          <div className={styles.reviewFormCard}>
            <div className={styles.starSelect}>
              <span className={styles.optionLabel}>별점</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className={`${styles.starBtn} ${star <= reviewRating ? styles.starActive : ""}`}
                  onClick={() => setReviewRating(star)}
                  type="button"
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              className={styles.reviewTextarea}
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
              placeholder="상품에 대한 솔직한 리뷰를 작성해주세요"
              rows={4}
            />
            <div className={styles.reviewImageUpload}>
              <div className={styles.reviewImagePreviews}>
                {reviewImagePreviews.map((src, i) => (
                  <div key={i} className={styles.reviewImagePreview}>
                    <img src={src} alt={`리뷰 이미지 ${i + 1}`} />
                    <button
                      className={styles.removeImageBtn}
                      onClick={() => handleRemoveReviewImage(i)}
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                {reviewImages.length < 5 && (
                  <label className={styles.addImageBtn}>
                    <span>+</span>
                    <span className={styles.addImageText}>{reviewImages.length}/5</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleReviewImageSelect}
                      hidden
                    />
                  </label>
                )}
              </div>
            </div>
            <button
              className={styles.submitReviewBtn}
              onClick={handleSubmitReview}
              disabled={submittingReview || !reviewContent.trim()}
            >
              {submittingReview ? "업로드 중..." : "리뷰 등록"}
            </button>
          </div>
        )}

        {reviews.length === 0 && !showReviewForm ? (
          <p className={styles.emptyReview}>아직 리뷰가 없습니다</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className={styles.reviewCard}>
              <div className={styles.reviewHeader}>
                <span className={styles.reviewAuthor}>{maskName(review.userName)}</span>
                <span className={styles.reviewRating}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                <span className={styles.reviewDate}>{review.createdAt}</span>
                {user?.uid === review.userId && (
                  <button className={styles.reviewDeleteBtn} onClick={() => handleDeleteReview(review.id)}>삭제</button>
                )}
              </div>
              {review.images && review.images.length > 0 && (
                <div className={styles.reviewImages}>
                  {review.images.map((img, i) => (
                    <button
                      key={i}
                      className={styles.reviewImageThumb}
                      onClick={() => setLightboxImage(img)}
                      type="button"
                    >
                      <img src={img} alt={`리뷰 사진 ${i + 1}`} loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
              <p className={styles.reviewContent}>{review.content}</p>
            </div>
          ))
        )}
      </div>

      {lightboxImage && (
        <div className={styles.lightbox} onClick={() => setLightboxImage(null)}>
          <button className={styles.lightboxClose} onClick={() => setLightboxImage(null)}>✕</button>
          <img src={lightboxImage} alt="리뷰 이미지 확대" className={styles.lightboxImg} />
        </div>
      )}

      {recommendedProducts.length > 0 && (
        <div className={styles.recommendSection}>
          <h2 className={styles.descTitle}>함께 구매한 상품</h2>
          <div className={styles.recommendGrid}>
            {recommendedProducts.map((p) => (
              <a key={p.id} href={`/products/${p.id}`} className={styles.recommendCard}>
                <div className={styles.recommendImage}>
                  <Image
                    src={p.thumbnail}
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className={styles.recommendImg}
                  />
                </div>
                <p className={styles.recommendName}>{p.name}</p>
                <p className={styles.recommendPrice}>{p.price.toLocaleString()}원</p>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail />
    </Suspense>
  );
}
