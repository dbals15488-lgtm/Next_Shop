"use client";

import { useState, useEffect, useRef } from "react";
import { getBanners, addBanner, updateBanner, deleteBanner } from "@/lib/services/bannerService";
import { uploadBannerImage, deleteProductImage } from "@/lib/services/storageService";
import { useDarkMode } from "@/hooks/useDarkMode";
import type { Banner } from "@/types";
import styles from "../page.module.css";
import bannerStyles from "./page.module.css";

export default function AdminBannersPage() {
  const { isDark } = useDarkMode();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [exposureStart, setExposureStart] = useState("");
  const [exposureEnd, setExposureEnd] = useState("");
  const [pcImage, setPcImage] = useState("");
  const [mobileImage, setMobileImage] = useState("");
  const [exposureType, setExposureType] = useState<"always" | "period">("always");
  const [pcPreview, setPcPreview] = useState("");
  const [mobilePreview, setMobilePreview] = useState("");

  const pcFileRef = useRef<HTMLInputElement>(null);
  const mobileFileRef = useRef<HTMLInputElement>(null);
  const [pcUploading, setPcUploading] = useState(false);
  const [mobileUploading, setMobileUploading] = useState(false);

  useEffect(() => {
    loadBanners();
  }, []);

  async function loadBanners() {
    const data = await getBanners();
    setBanners(data);
    setLoading(false);
  }

  function resetForm() {
    setTitle("");
    setLink("");
    setExposureType("always");
    setExposureStart("");
    setExposureEnd("");
    setPcImage("");
    setMobileImage("");
    setPcPreview("");
    setMobilePreview("");
    setEditId(null);
    setShowForm(false);
  }

  function handleEdit(banner: Banner) {
    setTitle(banner.title);
    setLink(banner.link === "/" ? "" : banner.link);
    setExposureType(banner.exposureStart && banner.exposureEnd ? "period" : "always");
    setExposureStart(banner.exposureStart);
    setExposureEnd(banner.exposureEnd);
    setPcImage(banner.pcImage);
    setMobileImage(banner.mobileImage);
    setPcPreview(banner.pcImage);
    setMobilePreview(banner.mobileImage);
    setEditId(banner.id);
    setShowForm(true);
  }

  async function handlePcUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPcUploading(true);
    try {
      const url = await uploadBannerImage("pc", file);
      setPcImage(url);
      setPcPreview(url);
    } catch {
      alert("PC 배너 업로드에 실패했습니다.");
    } finally {
      setPcUploading(false);
      if (pcFileRef.current) pcFileRef.current.value = "";
    }
  }

  async function handleMobileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMobileUploading(true);
    try {
      const url = await uploadBannerImage("mobile", file);
      setMobileImage(url);
      setMobilePreview(url);
    } catch {
      alert("모바일 배너 업로드에 실패했습니다.");
    } finally {
      setMobileUploading(false);
      if (mobileFileRef.current) mobileFileRef.current.value = "";
    }
  }

  async function handleSubmit() {
    if (!title.trim() || !pcImage || !mobileImage) {
      alert("제목, PC 이미지, 모바일 이미지는 필수입니다.");
      return;
    }
    setSaving(true);
    const finalLink = link.trim() || "/";
    const finalStart = exposureType === "always" ? "" : exposureStart;
    const finalEnd = exposureType === "always" ? "" : exposureEnd;
    try {
      if (editId) {
        await updateBanner(editId, {
          title: title.trim(),
          link: finalLink,
          pcImage,
          mobileImage,
          exposureStart: finalStart,
          exposureEnd: finalEnd,
        });
      } else {
        if (banners.length >= 8) {
          alert("배너는 최대 8개까지 등록할 수 있습니다.");
          setSaving(false);
          return;
        }
        await addBanner({
          title: title.trim(),
          link: finalLink,
          pcImage,
          mobileImage,
          order: banners.length,
          isActive: true,
          exposureStart: finalStart,
          exposureEnd: finalEnd,
          createdAt: new Date().toISOString(),
        });
      }
      resetForm();
      await loadBanners();
    } catch {
      alert("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(banner: Banner) {
    if (!confirm(`"${banner.title}" 배너를 삭제하시겠습니까?`)) return;
    try {
      if (banner.pcImage.includes("firebasestorage")) await deleteProductImage(banner.pcImage).catch(() => {});
      if (banner.mobileImage.includes("firebasestorage")) await deleteProductImage(banner.mobileImage).catch(() => {});
      await deleteBanner(banner.id);
      await loadBanners();
    } catch {
      alert("삭제에 실패했습니다.");
    }
  }

  async function handleToggleActive(banner: Banner) {
    await updateBanner(banner.id, { isActive: !banner.isActive });
    await loadBanners();
  }

  async function handleMove(idx: number, direction: "up" | "down") {
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= banners.length) return;
    const updated = [...banners];
    [updated[idx], updated[targetIdx]] = [updated[targetIdx], updated[idx]];
    await Promise.all(
      updated.map((b, i) => updateBanner(b.id, { order: i }))
    );
    await loadBanners();
  }

  if (loading) {
    return <div className={styles.container}><p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p></div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>배너 관리</h1>
        <button
          className={styles.formSubmitBtn}
          onClick={() => { resetForm(); setShowForm(true); }}
          disabled={banners.length >= 8 && !editId}
        >
          + 배너 등록 ({banners.length}/8)
        </button>
      </div>

      {showForm && (
        <div className={bannerStyles.formCard}>
          <h3 className={bannerStyles.formTitle}>{editId ? "배너 수정" : "배너 등록"}</h3>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>배너 제목</label>
            <input className={styles.formInput} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 겨울 신상 세일" />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>클릭 링크 (선택)</label>
            <input className={styles.formInput} value={link} onChange={(e) => setLink(e.target.value)} placeholder="예: /products?category=상의" />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>노출 기간</label>
            <div className={bannerStyles.exposureToggle}>
              <button type="button" className={`${bannerStyles.exposureToggleBtn} ${exposureType === "always" ? bannerStyles.exposureToggleBtnActive : ""}`} onClick={() => setExposureType("always")}>상시 노출</button>
              <button type="button" className={`${bannerStyles.exposureToggleBtn} ${exposureType === "period" ? bannerStyles.exposureToggleBtnActive : ""}`} onClick={() => setExposureType("period")}>기간 설정</button>
            </div>
            {exposureType === "period" && (
              <div className={bannerStyles.exposureRow} style={{ marginTop: "10px" }}>
                <div>
                  <input type="date" className={styles.formInput} style={{ colorScheme: isDark ? "dark" : "light" }} value={exposureStart} onChange={(e) => setExposureStart(e.target.value)} />
                </div>
                <span style={{ color: "var(--color-text-muted)", lineHeight: "40px" }}>~</span>
                <div>
                  <input type="date" className={styles.formInput} style={{ colorScheme: isDark ? "dark" : "light" }} value={exposureEnd} onChange={(e) => setExposureEnd(e.target.value)} />
                </div>
              </div>
            )}
          </div>

          <div className={bannerStyles.imageRow}>
            <div className={bannerStyles.imageUploadBox}>
              <label className={styles.formLabel}>PC 배너 <span className={bannerStyles.sizeHint}>(권장: 1920 x 600px)</span></label>
              {pcPreview ? (
                <div className={bannerStyles.previewWrap}>
                  <img src={pcPreview} alt="PC 배너" className={bannerStyles.previewImg} />
                  <button className={bannerStyles.removeBtn} onClick={() => { setPcImage(""); setPcPreview(""); }}>X</button>
                </div>
              ) : (
                <label className={bannerStyles.uploadArea}>
                  <input ref={pcFileRef} type="file" accept="image/*" onChange={handlePcUpload} hidden />
                  {pcUploading ? "업로드 중..." : "+ PC 이미지 업로드"}
                </label>
              )}
            </div>

            <div className={bannerStyles.imageUploadBox}>
              <label className={styles.formLabel}>모바일 배너 <span className={bannerStyles.sizeHint}>(권장: 768 x 500px)</span></label>
              {mobilePreview ? (
                <div className={bannerStyles.previewWrap}>
                  <img src={mobilePreview} alt="모바일 배너" className={bannerStyles.previewImg} />
                  <button className={bannerStyles.removeBtn} onClick={() => { setMobileImage(""); setMobilePreview(""); }}>X</button>
                </div>
              ) : (
                <label className={bannerStyles.uploadArea}>
                  <input ref={mobileFileRef} type="file" accept="image/*" onChange={handleMobileUpload} hidden />
                  {mobileUploading ? "업로드 중..." : "+ 모바일 이미지 업로드"}
                </label>
              )}
            </div>
          </div>

          <div className={bannerStyles.formActions}>
            <button className={styles.formCancelBtn} onClick={resetForm}>취소</button>
            <button className={styles.formSubmitBtn} onClick={handleSubmit} disabled={saving}>
              {saving ? "저장 중..." : editId ? "수정" : "등록"}
            </button>
          </div>
        </div>
      )}

      {banners.length === 0 ? (
        <p className={bannerStyles.empty}>등록된 배너가 없습니다.</p>
      ) : (
        <div className={bannerStyles.bannerList}>
          {banners.map((banner, idx) => (
            <div key={banner.id} className={`${bannerStyles.bannerCard} ${!banner.isActive ? bannerStyles.bannerInactive : ""}`}>
              <div className={bannerStyles.bannerOrder}>
                <button className={bannerStyles.moveBtn} onClick={() => handleMove(idx, "up")} disabled={idx === 0}>▲</button>
                <span className={bannerStyles.orderNum}>{idx + 1}</span>
                <button className={bannerStyles.moveBtn} onClick={() => handleMove(idx, "down")} disabled={idx === banners.length - 1}>▼</button>
              </div>

              <div className={bannerStyles.bannerImages}>
                <div className={bannerStyles.bannerThumb}>
                  <span className={bannerStyles.thumbLabel}>PC</span>
                  <img src={banner.pcImage} alt="PC" className={bannerStyles.thumbImg} />
                </div>
                <div className={bannerStyles.bannerThumb}>
                  <span className={bannerStyles.thumbLabel}>Mobile</span>
                  <img src={banner.mobileImage} alt="Mobile" className={bannerStyles.thumbImg} />
                </div>
              </div>

              <div className={bannerStyles.bannerInfo}>
                <strong className={bannerStyles.bannerTitle}>{banner.title}</strong>
                <span className={bannerStyles.bannerPeriod}>
                  {banner.exposureStart && banner.exposureEnd
                    ? `${banner.exposureStart} ~ ${banner.exposureEnd}`
                    : "상시 노출"}
                </span>
              </div>

              <div className={bannerStyles.bannerActions}>
                <button className={`${bannerStyles.toggleBtn} ${banner.isActive ? bannerStyles.toggleActive : ""}`} onClick={() => handleToggleActive(banner)}>
                  {banner.isActive ? "ON" : "OFF"}
                </button>
                <button className={styles.tableEditBtn} onClick={() => handleEdit(banner)}>수정</button>
                <button className={styles.tableDeleteBtn} onClick={() => handleDelete(banner)}>삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
