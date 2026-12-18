"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProductById, updateProduct, deleteProduct } from "@/lib/services/productService";
import { uploadProductImage, deleteProductImage } from "@/lib/services/storageService";
import { getMenus } from "@/lib/services/menuService";
import { useDarkMode } from "@/hooks/useDarkMode";
import RichEditor from "@/components/common/RichEditor";
import type { Product } from "@/types";
import styles from "../../page.module.css";

function getTotalStock(product: Product): number {
  return product.options.reduce((sum, opt) => sum + opt.subOptions.reduce((s, sub) => s + sub.stock, 0), 0);
}

function ProductDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isDark } = useDarkMode();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [detailUploading, setDetailUploading] = useState(false);
  const [exposureType, setExposureType] = useState<"always" | "period">("always");
  const [menuCategories, setMenuCategories] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const detailFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([getProductById(id), getMenus()]).then(([data, menus]) => {
      if (data) {
        if (!data.detailImages) data.detailImages = [];
        setProduct(data);
        setExposureType(data.exposureStart && data.exposureEnd ? "period" : "always");
      }
      const cats = menus
        .filter((m) => m.type === "product" && m.isActive && m.category)
        .map((m) => m.category!);
      setMenuCategories(cats);
      setLoading(false);
    });
  }, [id]);

  function handleStockChange(optIdx: number, subIdx: number, value: string) {
    if (!product) return;
    const updated = { ...product };
    updated.options = updated.options.map((opt, oi) =>
      oi === optIdx
        ? { ...opt, subOptions: opt.subOptions.map((sub, si) => si === subIdx ? { ...sub, stock: Math.max(0, Number(value) || 0) } : sub) }
        : opt
    );
    setProduct(updated);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!product || !e.target.files?.length) return;
    setUploading(true);
    try {
      const files = Array.from(e.target.files);
      const urls: string[] = [];
      for (const file of files) urls.push(await uploadProductImage(product.id, file));
      const newImages = [...product.images, ...urls];
      const newThumb = product.thumbnail.startsWith("/images/") ? urls[0] : product.thumbnail;
      setProduct({ ...product, images: newImages, thumbnail: newThumb });
    } catch { alert("이미지 업로드에 실패했습니다."); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function handleRemoveImage(url: string) {
    if (!product || !confirm("이 이미지를 삭제하시겠습니까?")) return;
    try { if (url.includes("firebasestorage.googleapis.com")) await deleteProductImage(url); } catch {}
    const newImages = product.images.filter((img) => img !== url);
    setProduct({ ...product, images: newImages, thumbnail: product.thumbnail === url ? (newImages[0] || "/images/product1.svg") : product.thumbnail });
  }

  async function handleDetailImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!product || !e.target.files?.length) return;
    setDetailUploading(true);
    try {
      const files = Array.from(e.target.files);
      const urls: string[] = [];
      for (const file of files) urls.push(await uploadProductImage(product.id, file));
      setProduct({ ...product, detailImages: [...(product.detailImages || []), ...urls] });
    } catch { alert("이미지 업로드에 실패했습니다."); }
    finally { setDetailUploading(false); if (detailFileRef.current) detailFileRef.current.value = ""; }
  }

  async function handleRemoveDetailImage(url: string) {
    if (!product || !confirm("이 상세 이미지를 삭제하시겠습니까?")) return;
    try { if (url.includes("firebasestorage.googleapis.com")) await deleteProductImage(url); } catch {}
    setProduct({ ...product, detailImages: (product.detailImages || []).filter((img) => img !== url) });
  }

  function handleMoveDetailImage(idx: number, direction: "up" | "down") {
    if (!product?.detailImages) return;
    const arr = [...product.detailImages];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= arr.length) return;
    [arr[idx], arr[targetIdx]] = [arr[targetIdx], arr[idx]];
    setProduct({ ...product, detailImages: arr });
  }

  async function handleSave() {
    if (!product) return;
    setSaving(true);
    try {
      const expStart = exposureType === "always" ? "" : (product.exposureStart || "");
      const expEnd = exposureType === "always" ? "" : (product.exposureEnd || "");
      await updateProduct(product.id, {
        name: product.name, price: product.price, category: product.category,
        description: product.description, detailImages: product.detailImages || [],
        options: product.options, exposureStart: expStart, exposureEnd: expEnd,
        thumbnail: product.thumbnail, images: product.images,
      });
      alert("저장되었습니다.");
    } catch { alert("저장에 실패했습니다."); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!product || !confirm(`"${product.name}" 상품을 삭제하시겠습니까?`)) return;
    await deleteProduct(product.id);
    router.push("/admin/products");
  }

  if (loading) {
    return <div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p></div>;
  }
  if (!product) {
    return <div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>상품을 찾을 수 없습니다.</p></div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>상품 수정</h1>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className={styles.headerBackBtn} onClick={() => router.push("/admin/products")}>
            <span className={styles.btnIcon}>←</span> 목록으로
          </button>
          <button className={styles.tableDeleteBtn} onClick={handleDelete}>🗑 삭제</button>
        </div>
      </div>

      <div className={styles.formPageBody}>
        {/* 기본 정보 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>기본 정보</h3>
          <div className={styles.productInfoGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>상품명</label>
              <input className={styles.formInput} value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>가격 (원)</label>
              <input type="number" className={styles.formInput} value={product.price} onChange={(e) => setProduct({ ...product, price: Math.max(0, Number(e.target.value) || 0) })} min={0} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>카테고리</label>
              <select className={styles.formSelect} value={product.category} onChange={(e) => setProduct({ ...product, category: e.target.value })}>
                {menuCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.formGroup} style={{ marginTop: "12px" }}>
            <label className={styles.formLabel}>상품 설명</label>
            <div className={styles.editorWrapper}>
              <RichEditor value={product.description} onChange={(val) => setProduct({ ...product, description: val })} placeholder="상품 상세 설명을 입력하세요" />
            </div>
          </div>
        </div>

        {/* 대표 이미지 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>대표 이미지</h3>
          <div className={styles.imageManager}>
            <div className={styles.thumbnailPreview}>
              <img src={product.thumbnail} alt="썸네일" className={styles.thumbnailImg} />
              <span className={styles.thumbnailLabel}>대표 이미지</span>
            </div>
            <div className={styles.imageGallery}>
              {product.images.map((img, idx) => (
                <div key={idx} className={`${styles.imageItem} ${product.thumbnail === img ? styles.imageItemActive : ""}`}>
                  <img src={img} alt={`상품 이미지 ${idx + 1}`} className={styles.imageItemImg} />
                  <div className={styles.imageItemOverlay}>
                    <button className={styles.imageItemBtn} onClick={() => setProduct({ ...product, thumbnail: img })}>★</button>
                    <button className={styles.imageItemBtnDanger} onClick={() => handleRemoveImage(img)}>✕</button>
                  </div>
                  {product.thumbnail === img && <div className={styles.imageItemBadge}>대표</div>}
                </div>
              ))}
              <label className={styles.imageUploadBtn}>
                <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImageUpload} hidden />
                {uploading ? <span className={styles.uploadingText}>업로드 중...</span> : <><span className={styles.uploadIcon}>+</span><span className={styles.uploadText}>이미지 추가</span></>}
              </label>
            </div>
          </div>
        </div>

        {/* 상세 이미지 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>상세 이미지</h3>
          <p className={styles.sectionHint}>상품 상세 페이지에 순서대로 표시됩니다.</p>
          <div className={styles.detailImageList}>
            {(product.detailImages || []).map((img, idx) => (
              <div key={idx} className={styles.detailImageRow}>
                <span className={styles.detailImageNum}>{idx + 1}</span>
                <img src={img} alt={`상세 ${idx + 1}`} className={styles.detailImageThumb} />
                <div className={styles.detailImageActions}>
                  <button className={styles.moveBtn} onClick={() => handleMoveDetailImage(idx, "up")} disabled={idx === 0}>▲</button>
                  <button className={styles.moveBtn} onClick={() => handleMoveDetailImage(idx, "down")} disabled={idx === (product.detailImages?.length || 0) - 1}>▼</button>
                  <button className={styles.imageItemBtnDanger} onClick={() => handleRemoveDetailImage(img)}>✕</button>
                </div>
              </div>
            ))}
          </div>
          <label className={styles.detailUploadBtn}>
            <input ref={detailFileRef} type="file" accept="image/*" multiple onChange={handleDetailImageUpload} hidden />
            {detailUploading ? "업로드 중..." : "+ 상세 이미지 추가"}
          </label>
        </div>

        {/* 노출 기간 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>노출 기간</h3>
          <div className={styles.exposureToggle}>
            <button className={`${styles.exposureToggleBtn} ${exposureType === "always" ? styles.exposureToggleBtnActive : ""}`} onClick={() => setExposureType("always")}>상시 노출</button>
            <button className={`${styles.exposureToggleBtn} ${exposureType === "period" ? styles.exposureToggleBtnActive : ""}`} onClick={() => setExposureType("period")}>기간 설정</button>
          </div>
          {exposureType === "period" && (
            <div className={styles.exposureRow} style={{ marginTop: "12px" }}>
              <input type="date" className={styles.formInput} style={{ colorScheme: isDark ? "dark" : "light" }} value={product.exposureStart || ""} onChange={(e) => setProduct({ ...product, exposureStart: e.target.value })} />
              <span>~</span>
              <input type="date" className={styles.formInput} style={{ colorScheme: isDark ? "dark" : "light" }} value={product.exposureEnd || ""} onChange={(e) => setProduct({ ...product, exposureEnd: e.target.value })} />
            </div>
          )}
        </div>

        {/* 옵션별 재고 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>옵션별 재고 (총 {getTotalStock(product)}개)</h3>
          {product.options.map((opt, optIdx) => (
            <div key={opt.id} className={styles.optionBlock}>
              <div className={styles.optionHeader}>{opt.name}</div>
              <div className={styles.subOptionGrid}>
                {opt.subOptions.map((sub, subIdx) => (
                  <div key={sub.id} className={styles.subOptionItem}>
                    <span className={styles.subOptionName}>{sub.name}</span>
                    <input type="number" className={styles.stockInput} value={sub.stock} onChange={(e) => handleStockChange(optIdx, subIdx, e.target.value)} min={0} />
                    <span className={styles.stockUnit}>개</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.formActions}>
          <button className={styles.formCancelBtn} onClick={() => router.push("/admin/products")}>취소</button>
          <button className={styles.formSubmitBtn} onClick={handleSave} disabled={saving}>
            {saving ? "저장 중..." : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminProductDetailPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
