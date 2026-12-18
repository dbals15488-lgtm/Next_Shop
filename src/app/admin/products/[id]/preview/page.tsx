"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProductById } from "@/lib/services/productService";
import { getReviewsByProduct } from "@/lib/services/reviewService";
import type { Product, ProductOption, SubOption, Review } from "@/types";
import productStyles from "@/app/products/[id]/page.module.css";
import adminStyles from "../../../page.module.css";

function PreviewContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<ProductOption | null>(null);
  const [selectedSub, setSelectedSub] = useState<SubOption | null>(null);

  useEffect(() => {
    async function load() {
      const data = await getProductById(id);
      setProduct(data);
      setLoading(false);
      const reviewData = await getReviewsByProduct(id);
      setReviews(reviewData);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className={adminStyles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className={adminStyles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>상품을 찾을 수 없습니다.</p>
      </div>
    );
  }

  const avgRating = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const isSoldOut = product.options.every((opt) => opt.subOptions.every((sub) => sub.stock === 0));
  const totalStock = product.options.reduce((sum, opt) => sum + opt.subOptions.reduce((s, sub) => s + sub.stock, 0), 0);

  return (
    <div>
      <div className={adminStyles.previewBar}>
        <div className={adminStyles.previewBarLeft}>
          <span className={adminStyles.previewBadge}>미리보기</span>
          <span className={adminStyles.previewProductName}>{product.name}</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className={adminStyles.tableEditBtn} onClick={() => router.push(`/admin/products/${id}`)}>수정</button>
          <button className={adminStyles.formCancelBtn} onClick={() => router.push("/admin/products")} style={{ padding: "6px 16px", fontSize: "13px" }}>← 목록으로</button>
        </div>
      </div>

      <div className={adminStyles.previewFrame}>
        <div className={productStyles.container}>
          <div className={productStyles.top}>
            <div className={productStyles.imageSection}>
              <div className={productStyles.mainImage}>
                <img src={product.thumbnail} alt={product.name} className={productStyles.detailImage} />
              </div>
            </div>

            <div className={productStyles.infoSection}>
              <p className={productStyles.category}>{product.category}</p>
              <h1 className={productStyles.name}>{product.name}</h1>
              <p className={productStyles.price}>{product.price.toLocaleString()}원</p>

              {reviews.length > 0 && (
                <div className={productStyles.ratingRow}>
                  <span className={productStyles.reviewRating}>{"★".repeat(Math.round(avgRating))}{"☆".repeat(5 - Math.round(avgRating))}</span>
                  <span className={productStyles.ratingText}>{avgRating.toFixed(1)} ({reviews.length}개 리뷰)</span>
                </div>
              )}

              <div className={productStyles.optionGroup}>
                <p className={productStyles.optionLabel}>색상</p>
                <div className={productStyles.optionButtons}>
                  {product.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => { setSelectedOption(opt); setSelectedSub(null); }}
                      className={`${productStyles.optionBtn} ${selectedOption?.id === opt.id ? productStyles.optionBtnActive : ""}`}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>

              {selectedOption && (
                <div className={productStyles.optionGroup}>
                  <p className={productStyles.optionLabel}>사이즈</p>
                  <div className={productStyles.optionButtons}>
                    {selectedOption.subOptions.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => sub.stock > 0 && setSelectedSub(sub)}
                        className={`${productStyles.optionBtn} ${selectedSub?.id === sub.id ? productStyles.optionBtnActive : ""} ${sub.stock === 0 ? productStyles.optionBtnDisabled : ""}`}
                      >
                        {sub.name}{sub.stock === 0 && " (품절)"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={productStyles.actions}>
                {isSoldOut ? (
                  <button className={productStyles.restockBtn} disabled>전체 품절</button>
                ) : (
                  <>
                    <button className={productStyles.cartBtn} disabled>장바구니</button>
                    <button className={productStyles.buyBtn} disabled>바로 구매</button>
                  </>
                )}
              </div>

              <div className={adminStyles.previewInfo}>
                <div className={adminStyles.previewInfoItem}>
                  <span className={adminStyles.previewInfoLabel}>총 재고</span>
                  <span className={adminStyles.previewInfoValue}>{totalStock}개</span>
                </div>
                <div className={adminStyles.previewInfoItem}>
                  <span className={adminStyles.previewInfoLabel}>노출 기간</span>
                  <span className={adminStyles.previewInfoValue}>
                    {product.exposureStart && product.exposureEnd
                      ? `${product.exposureStart} ~ ${product.exposureEnd}`
                      : "상시"}
                  </span>
                </div>
                <div className={adminStyles.previewInfoItem}>
                  <span className={adminStyles.previewInfoLabel}>리뷰</span>
                  <span className={adminStyles.previewInfoValue}>{reviews.length}개</span>
                </div>
              </div>
            </div>
          </div>

          <div className={productStyles.description}>
            <h2 className={productStyles.descTitle}>상품 정보</h2>
            <div className={productStyles.descText} dangerouslySetInnerHTML={{ __html: product.description }} />
            {product.detailImages && product.detailImages.length > 0 && (
              <div className={productStyles.detailImagesSection}>
                {product.detailImages.map((img, idx) => (
                  <img key={idx} src={img} alt={`${product.name} 상세 ${idx + 1}`} className={productStyles.detailImg} loading="lazy" />
                ))}
              </div>
            )}
          </div>

          {reviews.length > 0 && (
            <div className={productStyles.reviewSection}>
              <h2 className={productStyles.descTitle}>리뷰 ({reviews.length})</h2>
              {reviews.map((review) => (
                <div key={review.id} className={productStyles.reviewCard}>
                  <div className={productStyles.reviewHeader}>
                    <span className={productStyles.reviewAuthor}>{review.userName}</span>
                    <span className={productStyles.reviewRating}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                    <span className={productStyles.reviewDate}>{review.createdAt}</span>
                  </div>
                  <p className={productStyles.reviewContent}>{review.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminProductPreviewPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</div>}>
      <PreviewContent />
    </Suspense>
  );
}
