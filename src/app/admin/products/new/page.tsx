"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { addProduct } from "@/lib/services/productService";
import { uploadProductImage } from "@/lib/services/storageService";
import { getMenus } from "@/lib/services/menuService";
import { useDarkMode } from "@/hooks/useDarkMode";
import RichEditor from "@/components/common/RichEditor";
import type { Product, ProductOption, SubOption } from "@/types";
import styles from "../../page.module.css";

let idCounter = 0;
function generateId(): string {
  idCounter += 1;
  return "new_" + idCounter;
}

export default function AdminProductNewPage() {
  const router = useRouter();
  const { isDark } = useDarkMode();

  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [categoryVal, setCategoryVal] = useState("");
  const [menuCategories, setMenuCategories] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState<ProductOption[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [thumbnail, setThumbnail] = useState("");
  const [exposureType, setExposureType] = useState<"always" | "period">("always");
  const [exposureStart, setExposureStart] = useState("");
  const [exposureEnd, setExposureEnd] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const tempId = useRef("temp_" + generateId());

  useEffect(() => {
    getMenus().then((menus) => {
      const cats = menus
        .filter((m) => m.type === "product" && m.isActive && m.category)
        .map((m) => m.category!);
      setMenuCategories(cats);
      if (cats.length > 0 && !categoryVal) setCategoryVal(cats[0]);
    });
  }, []);

  function handleOptionAdd() {
    setOptions([...options, { id: generateId(), name: "", subOptions: [] }]);
  }

  function handleOptionNameChange(optIdx: number, val: string) {
    setOptions(options.map((opt, i) => i === optIdx ? { ...opt, name: val } : opt));
  }

  function handleOptionRemove(optIdx: number) {
    setOptions(options.filter((_, i) => i !== optIdx));
  }

  function handleSubOptionAdd(optIdx: number) {
    const sub: SubOption = { id: generateId(), name: "", stock: 0, price: 0 };
    setOptions(options.map((opt, i) => i === optIdx ? { ...opt, subOptions: [...opt.subOptions, sub] } : opt));
  }

  function handleSubOptionChange(optIdx: number, subIdx: number, field: "name" | "stock" | "price", value: string) {
    setOptions(options.map((opt, oi) =>
      oi === optIdx
        ? { ...opt, subOptions: opt.subOptions.map((sub, si) =>
            si === subIdx ? { ...sub, [field]: field === "name" ? value : Math.max(0, Number(value) || 0) } : sub
          )}
        : opt
    ));
  }

  function handleSubOptionRemove(optIdx: number, subIdx: number) {
    setOptions(options.map((opt, oi) =>
      oi === optIdx ? { ...opt, subOptions: opt.subOptions.filter((_, si) => si !== subIdx) } : opt
    ));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const files = Array.from(e.target.files);
      const urls: string[] = [];
      for (const file of files) urls.push(await uploadProductImage(tempId.current, file));
      setImages((prev) => [...prev, ...urls]);
      if (!thumbnail) setThumbnail(urls[0]);
    } catch { alert("이미지 업로드에 실패했습니다."); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  }

  function handleRemoveImage(url: string) {
    const newImages = images.filter((img) => img !== url);
    setImages(newImages);
    if (thumbnail === url) setThumbnail(newImages[0] || "");
  }

  async function handleSave() {
    if (!name.trim()) return alert("상품명을 입력해주세요.");
    if (price <= 0) return alert("가격을 입력해주세요.");
    if (options.length === 0) return alert("옵션을 최소 1개 추가해주세요.");
    for (const opt of options) {
      if (!opt.name.trim()) return alert("옵션 이름을 입력해주세요.");
      if (opt.subOptions.length === 0) return alert(`"${opt.name}" 옵션에 하위 옵션을 추가해주세요.`);
      for (const sub of opt.subOptions) {
        if (!sub.name.trim()) return alert("하위 옵션 이름을 입력해주세요.");
      }
    }

    setSaving(true);
    try {
      const now = new Date().toISOString();
      await addProduct({
        name: name.trim(),
        price,
        description: description.trim(),
        category: categoryVal,
        images,
        thumbnail: thumbnail || "/images/product1.svg",
        detailImages: [],
        options,
        exposureStart: exposureType === "always" ? "" : exposureStart,
        exposureEnd: exposureType === "always" ? "" : exposureEnd,
        createdAt: now,
        updatedAt: now,
      });
      router.push("/admin/products");
    } catch {
      alert("상품 등록에 실패했습니다.");
      setSaving(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>상품 등록</h1>
        <button className={styles.headerBackBtn} onClick={() => router.push("/admin/products")}>
          <span className={styles.btnIcon}>←</span> 목록으로
        </button>
      </div>

      <div className={styles.formPageBody}>
        {/* 기본 정보 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>기본 정보</h3>
          <div className={styles.productInfoGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>상품명 *</label>
              <input className={styles.formInput} value={name} onChange={(e) => setName(e.target.value)} placeholder="상품명을 입력하세요" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>가격 (원) *</label>
              <input type="number" className={styles.formInput} value={price || ""} onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))} placeholder="0" min={0} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>카테고리</label>
              <select className={styles.formSelect} value={categoryVal} onChange={(e) => setCategoryVal(e.target.value)}>
                {menuCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.formGroup} style={{ marginTop: "12px" }}>
            <label className={styles.formLabel}>상품 설명</label>
            <div className={styles.editorWrapper}>
              <RichEditor value={description} onChange={setDescription} placeholder="상품 상세 설명을 입력하세요" />
            </div>
          </div>
        </div>

        {/* 옵션 */}
        <div className={styles.modalSection}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.modalSubtitle}>옵션 *</h3>
            <button className={styles.actionButton} onClick={handleOptionAdd}>+ 옵션 추가</button>
          </div>
          <p className={styles.sectionHint}>색상 등 1차 옵션을 추가하고, 각 옵션에 사이즈 등 하위 옵션을 넣으세요.</p>
          {options.map((opt, optIdx) => (
            <div key={opt.id} className={styles.optionBlock}>
              <div className={styles.optionHeaderEdit}>
                <input className={styles.formInput} value={opt.name} onChange={(e) => handleOptionNameChange(optIdx, e.target.value)} placeholder="옵션명 (예: 블랙)" style={{ flex: 1 }} />
                <button className={styles.imageItemBtnDanger} onClick={() => handleOptionRemove(optIdx)} title="옵션 삭제">✕</button>
              </div>
              <div className={styles.subOptionGrid}>
                {opt.subOptions.map((sub, subIdx) => (
                  <div key={sub.id} className={styles.subOptionItem}>
                    <input className={styles.formInput} value={sub.name} onChange={(e) => handleSubOptionChange(optIdx, subIdx, "name", e.target.value)} placeholder="사이즈 (예: M)" style={{ width: "200px" }} />
                    <input type="number" className={styles.stockInput} value={sub.stock || ""} onChange={(e) => handleSubOptionChange(optIdx, subIdx, "stock", e.target.value)} placeholder="재고" min={0} />
                    <span className={styles.stockUnit}>개</span>
                    <button className={styles.imageItemBtnDanger} onClick={() => handleSubOptionRemove(optIdx, subIdx)} title="삭제" style={{ width: "24px", height: "24px", fontSize: "10px" }}>✕</button>
                  </div>
                ))}
                <button className={styles.addSubBtn} onClick={() => handleSubOptionAdd(optIdx)}>+ 하위 옵션</button>
              </div>
            </div>
          ))}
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
              <input type="date" className={styles.formInput} style={{ colorScheme: isDark ? "dark" : "light" }} value={exposureStart} onChange={(e) => setExposureStart(e.target.value)} />
              <span>~</span>
              <input type="date" className={styles.formInput} style={{ colorScheme: isDark ? "dark" : "light" }} value={exposureEnd} onChange={(e) => setExposureEnd(e.target.value)} />
            </div>
          )}
        </div>

        {/* 이미지 */}
        <div className={styles.modalSection}>
          <h3 className={styles.modalSubtitle}>상품 이미지</h3>
          <div className={styles.imageGallery}>
            {images.map((img, idx) => (
              <div key={idx} className={`${styles.imageItem} ${thumbnail === img ? styles.imageItemActive : ""}`}>
                <img src={img} alt={`이미지 ${idx + 1}`} className={styles.imageItemImg} />
                <div className={styles.imageItemOverlay}>
                  <button className={styles.imageItemBtn} onClick={() => setThumbnail(img)} title="대표 설정">★</button>
                  <button className={styles.imageItemBtnDanger} onClick={() => handleRemoveImage(img)} title="삭제">✕</button>
                </div>
                {thumbnail === img && <div className={styles.imageItemBadge}>대표</div>}
              </div>
            ))}
            <label className={styles.imageUploadBtn}>
              <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImageUpload} hidden />
              {uploading ? <span className={styles.uploadingText}>업로드 중...</span> : <><span className={styles.uploadIcon}>+</span><span className={styles.uploadText}>이미지 추가</span></>}
            </label>
          </div>
        </div>

        <div className={styles.formActions}>
          <button className={styles.formCancelBtn} onClick={() => router.push("/admin/products")}>취소</button>
          <button className={styles.formSubmitBtn} onClick={handleSave} disabled={saving}>
            {saving ? "등록 중..." : "상품 등록"}
          </button>
        </div>
      </div>
    </div>
  );
}
