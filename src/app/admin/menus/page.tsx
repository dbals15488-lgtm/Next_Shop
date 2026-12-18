"use client";

import { useState, useEffect } from "react";
import { getMenus, addMenu, updateMenu, deleteMenu } from "@/lib/services/menuService";
import { getProducts } from "@/lib/services/productService";
import type { MenuItem, MenuType } from "@/types";
import styles from "../page.module.css";

const menuTypeLabels: Record<MenuType, string> = {
  product: "상품 진열",
  board: "게시판",
};

export default function AdminMenusPage() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [productCategories, setProductCategories] = useState<string[]>([]);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);

  const [label, setLabel] = useState("");
  const [menuType, setMenuType] = useState<MenuType>("product");
  const [category, setCategory] = useState("");
  const [customHref, setCustomHref] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [customCategory, setCustomCategory] = useState("");

  useEffect(() => {
    loadMenus();
    loadCategories();
  }, []);

  async function loadMenus() {
    let data = await getMenus();
    if (data.length === 0) {
      const defaults: Omit<MenuItem, "id">[] = [
        { label: "전체", type: "product", category: "", href: "/products", order: 1, isActive: true },
        { label: "상의", type: "product", category: "상의", href: "/products?category=상의", order: 2, isActive: true },
        { label: "하의", type: "product", category: "하의", href: "/products?category=하의", order: 3, isActive: true },
        { label: "아우터", type: "product", category: "아우터", href: "/products?category=아우터", order: 4, isActive: true },
        { label: "가방", type: "product", category: "가방", href: "/products?category=가방", order: 5, isActive: true },
        { label: "액세서리", type: "product", category: "액세서리", href: "/products?category=액세서리", order: 6, isActive: true },
        { label: "커뮤니티", type: "board", href: "/community", order: 7, isActive: true },
      ];
      for (const item of defaults) {
        await addMenu(item);
      }
      data = await getMenus();
    }
    setMenus(data);
    setLoading(false);
  }

  async function loadCategories() {
    const products = await getProducts();
    const cats = new Set<string>();
    for (const p of products) {
      if (p.category) cats.add(p.category);
    }
    setProductCategories([...cats].sort());
  }

  function openCreate() {
    setEditItem(null);
    setLabel("");
    setMenuType("product");
    setCategory("");
    setCustomHref("");
    setCustomCategory("");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(item: MenuItem) {
    setEditItem(item);
    setLabel(item.label);
    setMenuType(item.type);
    const isCustom = item.category && !productCategories.includes(item.category);
    setCategory(isCustom ? "__custom__" : (item.category || ""));
    setCustomCategory(isCustom ? (item.category || "") : "");
    setCustomHref(item.type === "board" ? item.href : "");
    setIsActive(item.isActive);
    setModalOpen(true);
  }

  function getEffectiveCategory(): string {
    return category === "__custom__" ? customCategory.trim() : category;
  }

  function buildHref(): string {
    if (menuType === "product") {
      const cat = getEffectiveCategory();
      if (!cat) return "/products";
      return `/products?category=${cat}`;
    }
    return customHref || "/community";
  }

  async function handleSave() {
    if (!label.trim()) return alert("메뉴 이름을 입력하세요.");
    if (menuType === "board" && !customHref.trim()) return alert("페이지 경로를 입력하세요.");
    if (menuType === "product" && category === "__custom__" && !customCategory.trim()) return alert("카테고리를 입력하세요.");

    const href = buildHref();
    const effectiveCat = getEffectiveCategory();

    if (editItem) {
      await updateMenu(editItem.id, {
        label: label.trim(),
        type: menuType,
        category: menuType === "product" ? effectiveCat : undefined,
        href,
        isActive,
      });
    } else {
      const maxOrder = menus.length > 0 ? Math.max(...menus.map((m) => m.order)) : 0;
      await addMenu({
        label: label.trim(),
        type: menuType,
        category: menuType === "product" ? effectiveCat : undefined,
        href,
        order: maxOrder + 1,
        isActive,
      });
    }
    setModalOpen(false);
    await loadMenus();
  }

  async function handleDelete(id: string) {
    if (!confirm("이 메뉴를 삭제하시겠습니까?")) return;
    await deleteMenu(id);
    await loadMenus();
  }

  async function handleToggleActive(item: MenuItem) {
    await updateMenu(item.id, { isActive: !item.isActive });
    await loadMenus();
  }

  async function handleMoveOrder(idx: number, direction: "up" | "down") {
    if (direction === "up" && idx === 0) return;
    if (direction === "down" && idx === menus.length - 1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    const current = menus[idx];
    const target = menus[swapIdx];

    await Promise.all([
      updateMenu(current.id, { order: target.order }),
      updateMenu(target.id, { order: current.order }),
    ]);
    await loadMenus();
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <h1 className={styles.title} style={{ margin: 0 }}>메뉴 관리</h1>
        <button className={styles.addBtn} onClick={openCreate}>+ 메뉴 추가</button>
      </div>

      <p style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "16px" }}>
        사용자 페이지 상단 네비게이션에 표시되는 메뉴를 관리합니다. 순서 변경, 활성/비활성 전환이 가능합니다.
      </p>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: "60px" }}>순서</th>
              <th>메뉴명</th>
              <th>유형</th>
              <th>카테고리 / 경로</th>
              <th style={{ width: "80px" }}>상태</th>
              <th style={{ width: "160px" }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {menus.map((item, idx) => (
              <tr key={item.id} style={{ opacity: item.isActive ? 1 : 0.5 }}>
                <td>
                  <div style={{ display: "flex", gap: "4px" }}>
                    <button
                      onClick={() => handleMoveOrder(idx, "up")}
                      disabled={idx === 0}
                      style={{
                        width: "24px", height: "24px", border: "1px solid var(--color-border)",
                        borderRadius: "4px", background: "var(--color-surface)", cursor: idx === 0 ? "default" : "pointer",
                        fontSize: "12px", color: "var(--color-text-secondary)",
                      }}
                    >▲</button>
                    <button
                      onClick={() => handleMoveOrder(idx, "down")}
                      disabled={idx === menus.length - 1}
                      style={{
                        width: "24px", height: "24px", border: "1px solid var(--color-border)",
                        borderRadius: "4px", background: "var(--color-surface)", cursor: idx === menus.length - 1 ? "default" : "pointer",
                        fontSize: "12px", color: "var(--color-text-secondary)",
                      }}
                    >▼</button>
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{item.label}</td>
                <td>
                  <span
                    className={styles.badge}
                    style={{
                      background: item.type === "product" ? "var(--color-primary-light)" : "#fef3c7",
                      color: item.type === "product" ? "var(--color-primary)" : "#92400e",
                    }}
                  >
                    {menuTypeLabels[item.type]}
                  </span>
                </td>
                <td style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>
                  {item.type === "product" ? (item.category || "전체") : item.href}
                </td>
                <td>
                  <button
                    onClick={() => handleToggleActive(item)}
                    style={{
                      padding: "4px 10px", borderRadius: "6px", border: "none", fontSize: "12px", fontWeight: 600, cursor: "pointer",
                      background: item.isActive ? "#dcfce7" : "#fef2f2",
                      color: item.isActive ? "#16a34a" : "#dc2626",
                    }}
                  >
                    {item.isActive ? "활성" : "비활성"}
                  </button>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button className={styles.editBtn} onClick={() => openEdit(item)}>수정</button>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(item.id)}>삭제</button>
                  </div>
                </td>
              </tr>
            ))}
            {menus.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>
                  등록된 메뉴가 없습니다. 메뉴를 추가해주세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 메뉴 추가/수정 모달 */}
      {modalOpen && (
        <div className={styles.modalOverlay} onClick={() => setModalOpen(false)}>
          <div className={styles.modal} style={{ maxWidth: "520px" }} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>{editItem ? "메뉴 수정" : "메뉴 추가"}</h2>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>메뉴 이름</label>
              <input
                className={styles.formInput}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="예: 상의, 커뮤니티"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>메뉴 유형</label>
              <div className={styles.exposureToggle}>
                <button
                  className={`${styles.exposureToggleBtn} ${menuType === "product" ? styles.exposureToggleBtnActive : ""}`}
                  onClick={() => setMenuType("product")}
                  type="button"
                >
                  상품 진열
                </button>
                <button
                  className={`${styles.exposureToggleBtn} ${menuType === "board" ? styles.exposureToggleBtnActive : ""}`}
                  onClick={() => setMenuType("board")}
                  type="button"
                >
                  게시판
                </button>
              </div>
              <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                {menuType === "product"
                  ? "상품 목록 페이지로 이동합니다. 카테고리를 선택하면 해당 카테고리만 표시됩니다."
                  : "커뮤니티/게시판 같은 별도 페이지로 이동합니다."}
              </p>
            </div>

            {menuType === "product" && (
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>카테고리</label>
                <select
                  className={styles.formSelect}
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); if (e.target.value !== "__custom__") setCustomCategory(""); }}
                >
                  <option value="">전체 (카테고리 필터 없음)</option>
                  {productCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="__custom__">직접 입력</option>
                </select>
                {category === "__custom__" && (
                  <input
                    className={styles.formInput}
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="새 카테고리 이름 입력"
                    style={{ marginTop: "8px" }}
                  />
                )}
              </div>
            )}

            {menuType === "board" && (
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>페이지 경로</label>
                <input
                  className={styles.formInput}
                  value={customHref}
                  onChange={(e) => setCustomHref(e.target.value)}
                  placeholder="예: /community"
                />
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                  이동할 페이지의 경로를 입력하세요.
                </p>
              </div>
            )}

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>활성 상태</label>
              <div className={styles.exposureToggle}>
                <button
                  className={`${styles.exposureToggleBtn} ${isActive ? styles.exposureToggleBtnActive : ""}`}
                  onClick={() => setIsActive(true)}
                  type="button"
                >
                  활성
                </button>
                <button
                  className={`${styles.exposureToggleBtn} ${!isActive ? styles.exposureToggleBtnActive : ""}`}
                  onClick={() => setIsActive(false)}
                  type="button"
                >
                  비활성
                </button>
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", marginTop: "24px", justifyContent: "flex-end" }}>
              <button className={styles.cancelBtn} onClick={() => setModalOpen(false)}>취소</button>
              <button className={styles.saveBtn} onClick={handleSave}>
                {editItem ? "수정" : "추가"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
