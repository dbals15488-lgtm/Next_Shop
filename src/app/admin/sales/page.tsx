"use client";

import { useState, useEffect, useMemo } from "react";
import { getAllOrders } from "@/lib/services/orderService";
import { getProducts } from "@/lib/services/productService";
import type { Order, Product } from "@/types";
import styles from "../page.module.css";

type PeriodTab = "daily" | "monthly" | "yearly";
type ViewTab = "period" | "category" | "product";

interface PeriodRow {
  key: string;
  orderCount: number;
  revenue: number;
  cancelCount: number;
  avgPrice: number;
}

interface CategoryRow {
  category: string;
  orderCount: number;
  revenue: number;
  itemCount: number;
}

interface ProductRow {
  productId: string;
  productName: string;
  category: string;
  orderCount: number;
  revenue: number;
  itemCount: number;
}

export default function AdminSalesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [viewTab, setViewTab] = useState<ViewTab>("period");
  const [periodTab, setPeriodTab] = useState<PeriodTab>("monthly");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [today, setToday] = useState("");
  const [thisMonth, setThisMonth] = useState("");
  const [filterYear, setFilterYear] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");

  useEffect(() => {
    const now = new Date();
    setToday(now.toISOString().slice(0, 10));
    setThisMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
    async function load() {
      const [orderData, productData] = await Promise.all([getAllOrders(), getProducts()]);
      setOrders(orderData);
      setProducts(productData);
      setLoading(false);
    }
    load();
  }, []);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    for (const o of orders) {
      const y = o.createdAt.slice(0, 4);
      if (y) years.add(y);
    }
    return [...years].sort().reverse();
  }, [orders]);

  const filteredOrders = useMemo(() => {
    let result = orders;
    if (filterYear !== "all") {
      result = result.filter((o) => o.createdAt.startsWith(filterYear));
    }
    if (filterMonth !== "all") {
      if (filterYear !== "all") {
        result = result.filter((o) => o.createdAt.startsWith(`${filterYear}-${filterMonth}`));
      } else {
        result = result.filter((o) => o.createdAt.slice(5, 7) === filterMonth);
      }
    }
    return result;
  }, [orders, filterYear, filterMonth]);

  const totalRevenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.finalPrice, 0);
  const filteredRevenue = filteredOrders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.finalPrice, 0);
  const filteredOrderCount = filteredOrders.length;
  const filteredCancelCount = filteredOrders.filter((o) => o.status === "cancelled").length;
  const filteredValidCount = filteredOrderCount - filteredCancelCount;
  const avgOrderPrice = filteredValidCount > 0 ? Math.round(filteredRevenue / filteredValidCount) : 0;

  const monthRevenue = orders
    .filter((o) => o.status !== "cancelled" && o.createdAt.startsWith(thisMonth))
    .reduce((s, o) => s + o.finalPrice, 0);

  const todayRevenue = orders
    .filter((o) => o.status !== "cancelled" && o.createdAt.startsWith(today))
    .reduce((s, o) => s + o.finalPrice, 0);

  const isFilterActive = filterYear !== "all" || filterMonth !== "all";
  const filterLabel = (() => {
    if (filterYear !== "all" && filterMonth !== "all") return `${filterYear}년 ${parseInt(filterMonth)}월 매출`;
    if (filterYear !== "all") return `${filterYear}년 매출`;
    if (filterMonth !== "all") return `${parseInt(filterMonth)}월 매출`;
    return "이번 달 매출";
  })();

  // 기간별 데이터
  const periodData = useMemo(() => {
    const map = new Map<string, { revenue: number; count: number; cancelCount: number }>();
    for (const o of filteredOrders) {
      const d = o.createdAt.slice(0, 10);
      let key: string;
      if (periodTab === "daily") key = d;
      else if (periodTab === "monthly") key = d.slice(0, 7);
      else key = d.slice(0, 4);

      const prev = map.get(key) || { revenue: 0, count: 0, cancelCount: 0 };
      prev.count += 1;
      if (o.status === "cancelled") prev.cancelCount += 1;
      else prev.revenue += o.finalPrice;
      map.set(key, prev);
    }
    const rows: PeriodRow[] = [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([key, data]) => ({
        key,
        orderCount: data.count,
        revenue: data.revenue,
        cancelCount: data.cancelCount,
        avgPrice: data.count - data.cancelCount > 0 ? Math.round(data.revenue / (data.count - data.cancelCount)) : 0,
      }));
    return rows;
  }, [filteredOrders, periodTab]);

  // 카테고리별 데이터
  const categoryData = useMemo(() => {
    const map = new Map<string, { revenue: number; orderIds: Set<string>; itemCount: number }>();
    for (const o of filteredOrders) {
      if (o.status === "cancelled") continue;
      for (const item of o.items) {
        const p = productMap.get(item.productId);
        const cat = p?.category || "기타";
        const prev = map.get(cat) || { revenue: 0, orderIds: new Set(), itemCount: 0 };
        prev.revenue += item.price * item.quantity;
        prev.orderIds.add(o.id);
        prev.itemCount += item.quantity;
        map.set(cat, prev);
      }
    }
    const rows: CategoryRow[] = [...map.entries()]
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .map(([category, data]) => ({
        category,
        orderCount: data.orderIds.size,
        revenue: data.revenue,
        itemCount: data.itemCount,
      }));
    return rows;
  }, [filteredOrders, productMap]);

  // 상품별 데이터
  const productData = useMemo(() => {
    const map = new Map<string, { name: string; category: string; revenue: number; orderIds: Set<string>; itemCount: number }>();
    for (const o of filteredOrders) {
      if (o.status === "cancelled") continue;
      for (const item of o.items) {
        const p = productMap.get(item.productId);
        const prev = map.get(item.productId) || {
          name: item.productName,
          category: p?.category || "기타",
          revenue: 0,
          orderIds: new Set(),
          itemCount: 0,
        };
        prev.revenue += item.price * item.quantity;
        prev.orderIds.add(o.id);
        prev.itemCount += item.quantity;
        map.set(item.productId, prev);
      }
    }
    let rows: ProductRow[] = [...map.entries()]
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .map(([productId, data]) => ({
        productId,
        productName: data.name,
        category: data.category,
        orderCount: data.orderIds.size,
        revenue: data.revenue,
        itemCount: data.itemCount,
      }));
    if (categoryFilter !== "all") {
      rows = rows.filter((r) => r.category === categoryFilter);
    }
    return rows;
  }, [filteredOrders, productMap, categoryFilter]);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    for (const p of products) cats.add(p.category);
    return ["all", ...cats];
  }, [products]);

  const maxPeriodRevenue = Math.max(1, ...periodData.map((r) => r.revenue));
  const maxCatRevenue = Math.max(1, ...categoryData.map((r) => r.revenue));
  const maxProductRevenue = Math.max(1, ...productData.map((r) => r.revenue));

  const periodLabels: Record<PeriodTab, string> = { daily: "일별", monthly: "월별", yearly: "연도별" };

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-muted)" }}>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>매출 관리</h1>

      {/* 기간 필터 */}
      <div className={styles.toolbar} style={{ gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-secondary)" }}>기간 필터</span>
          <select
            className={styles.formSelect}
            value={filterYear}
            onChange={(e) => { setFilterYear(e.target.value); if (e.target.value === "all") setFilterMonth("all"); }}
            style={{ minWidth: "100px" }}
          >
            <option value="all">전체 연도</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}년</option>
            ))}
          </select>
          <select
            className={styles.formSelect}
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            style={{ minWidth: "90px" }}
          >
            <option value="all">전체 월</option>
            {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map((m) => (
              <option key={m} value={m}>{parseInt(m)}월</option>
            ))}
          </select>
          {isFilterActive && (
            <button
              onClick={() => { setFilterYear("all"); setFilterMonth("all"); }}
              style={{
                padding: "10px 20px",
                border: "1px solid var(--color-primary)",
                borderRadius: "10px",
                fontSize: "14px",
                background: "var(--color-primary)",
                color: "#fff",
                cursor: "pointer",
                lineHeight: "1",
              }}
            >
              초기화
            </button>
          )}
        </div>
        {isFilterActive && (
          <span style={{ fontSize: "13px", color: "var(--color-primary)", fontWeight: 600 }}>
            {filterLabel}: {filteredRevenue.toLocaleString()}원 ({filteredOrderCount}건)
          </span>
        )}
      </div>

      {/* 요약 카드 */}
      <div className={styles.statGrid} style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>💰</div>
          <div className={styles.statLabel}>총 매출</div>
          <div className={styles.statValue}>{totalRevenue.toLocaleString()}<span style={{ fontSize: "14px", fontWeight: 400 }}>원</span></div>
        </div>
        <div className={styles.statCard} style={isFilterActive ? { border: "2px solid var(--color-primary)" } : undefined}>
          <div className={styles.statIcon}>{isFilterActive ? "🔍" : "📅"}</div>
          <div className={styles.statLabel}>{filterLabel}</div>
          <div className={styles.statValue}>
            {isFilterActive ? filteredRevenue.toLocaleString() : monthRevenue.toLocaleString()}
            <span style={{ fontSize: "14px", fontWeight: 400 }}>원</span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📆</div>
          <div className={styles.statLabel}>오늘 매출</div>
          <div className={styles.statValue}>{todayRevenue.toLocaleString()}<span style={{ fontSize: "14px", fontWeight: 400 }}>원</span></div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📊</div>
          <div className={styles.statLabel}>평균 주문 금액</div>
          <div className={styles.statValue}>{avgOrderPrice.toLocaleString()}<span style={{ fontSize: "14px", fontWeight: 400 }}>원</span></div>
        </div>
      </div>

      {/* 뷰 탭 */}
      <div className={styles.toolbar}>
        <div className={styles.filterRow}>
          {([
            { key: "period", label: "기간별 매출" },
            { key: "category", label: "카테고리별 매출" },
            { key: "product", label: "상품별 매출" },
          ] as { key: ViewTab; label: string }[]).map((tab) => (
            <button
              key={tab.key}
              className={`${styles.filterBtn} ${viewTab === tab.key ? styles.filterBtnActive : ""}`}
              onClick={() => setViewTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 기간별 매출 */}
      {viewTab === "period" && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.filterRow}>
              {(["daily", "monthly", "yearly"] as PeriodTab[]).map((p) => (
                <button
                  key={p}
                  className={`${styles.filterBtn} ${periodTab === p ? styles.filterBtnActive : ""}`}
                  onClick={() => setPeriodTab(p)}
                >
                  {periodLabels[p]}
                </button>
              ))}
            </div>
            <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
              총 {periodData.length}개 기간
            </div>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>기간</th>
                  <th>주문 건수</th>
                  <th>취소 건수</th>
                  <th>매출</th>
                  <th>평균 주문 금액</th>
                  <th>매출 비중</th>
                </tr>
              </thead>
              <tbody>
                {periodData.map((row) => (
                  <tr key={row.key}>
                    <td style={{ fontWeight: 600 }}>{row.key}</td>
                    <td>{row.orderCount}건</td>
                    <td>
                      {row.cancelCount > 0 ? (
                        <span style={{ color: "var(--color-error)" }}>{row.cancelCount}건</span>
                      ) : (
                        <span style={{ color: "var(--color-text-muted)" }}>0건</span>
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.revenue.toLocaleString()}원</td>
                    <td>{row.avgPrice.toLocaleString()}원</td>
                    <td style={{ width: "200px" }}>
                      <div className={styles.chartBarWrap} style={{ height: "16px" }}>
                        <div
                          className={styles.chartBar}
                          style={{ width: `${(row.revenue / maxPeriodRevenue) * 100}%`, background: "#6366f1" }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
                {periodData.length > 0 && (
                  <tr style={{ background: "var(--color-surface)" }}>
                    <td style={{ fontWeight: 700 }}>합계</td>
                    <td style={{ fontWeight: 700 }}>{periodData.reduce((s, r) => s + r.orderCount, 0)}건</td>
                    <td style={{ fontWeight: 700, color: "var(--color-error)" }}>{periodData.reduce((s, r) => s + r.cancelCount, 0)}건</td>
                    <td style={{ fontWeight: 700 }}>{periodData.reduce((s, r) => s + r.revenue, 0).toLocaleString()}원</td>
                    <td></td>
                    <td></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 카테고리별 매출 */}
      {viewTab === "category" && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>카테고리</th>
                <th>주문 건수</th>
                <th>판매 수량</th>
                <th>매출</th>
                <th>매출 비중</th>
              </tr>
            </thead>
            <tbody>
              {categoryData.map((row) => (
                <tr key={row.category}>
                  <td style={{ fontWeight: 600 }}>{row.category}</td>
                  <td>{row.orderCount}건</td>
                  <td>{row.itemCount}개</td>
                  <td style={{ fontWeight: 600 }}>{row.revenue.toLocaleString()}원</td>
                  <td style={{ width: "240px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div className={styles.chartBarWrap} style={{ height: "16px", flex: 1 }}>
                        <div
                          className={styles.chartBar}
                          style={{ width: `${(row.revenue / maxCatRevenue) * 100}%`, background: "#22c55e" }}
                        />
                      </div>
                      <span style={{ fontSize: "12px", color: "var(--color-text-muted)", width: "36px", textAlign: "right" }}>
                        {totalRevenue > 0 ? Math.round((row.revenue / totalRevenue) * 100) : 0}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {categoryData.length > 0 && (
                <tr style={{ background: "var(--color-surface)" }}>
                  <td style={{ fontWeight: 700 }}>합계</td>
                  <td style={{ fontWeight: 700 }}>{categoryData.reduce((s, r) => s + r.orderCount, 0)}건</td>
                  <td style={{ fontWeight: 700 }}>{categoryData.reduce((s, r) => s + r.itemCount, 0)}개</td>
                  <td style={{ fontWeight: 700 }}>{categoryData.reduce((s, r) => s + r.revenue, 0).toLocaleString()}원</td>
                  <td></td>
                </tr>
              )}
              {categoryData.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "40px 0", color: "var(--color-text-muted)" }}>데이터 없음</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 상품별 매출 */}
      {viewTab === "product" && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.filterRow}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`${styles.filterBtn} ${categoryFilter === cat ? styles.filterBtnActive : ""}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat === "all" ? "전체" : cat}
                </button>
              ))}
            </div>
            <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
              {productData.length}개 상품
            </div>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>순위</th>
                  <th>상품명</th>
                  <th>카테고리</th>
                  <th>주문 건수</th>
                  <th>판매 수량</th>
                  <th>매출</th>
                  <th>매출 비중</th>
                </tr>
              </thead>
              <tbody>
                {productData.map((row, idx) => (
                  <tr key={row.productId}>
                    <td>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        fontSize: "12px",
                        fontWeight: 700,
                        background: idx < 3 ? "var(--color-primary)" : "var(--color-surface)",
                        color: idx < 3 ? "#fff" : "var(--color-text-secondary)",
                      }}>
                        {idx + 1}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.productName}</td>
                    <td>
                      <span className={styles.badge} style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
                        {row.category}
                      </span>
                    </td>
                    <td>{row.orderCount}건</td>
                    <td>{row.itemCount}개</td>
                    <td style={{ fontWeight: 600 }}>{row.revenue.toLocaleString()}원</td>
                    <td style={{ width: "180px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div className={styles.chartBarWrap} style={{ height: "16px", flex: 1 }}>
                          <div
                            className={styles.chartBar}
                            style={{ width: `${(row.revenue / maxProductRevenue) * 100}%`, background: "#f59e0b" }}
                          />
                        </div>
                        <span style={{ fontSize: "12px", color: "var(--color-text-muted)", width: "36px", textAlign: "right" }}>
                          {totalRevenue > 0 ? Math.round((row.revenue / totalRevenue) * 100) : 0}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {productData.length > 0 && (
                  <tr style={{ background: "var(--color-surface)" }}>
                    <td></td>
                    <td style={{ fontWeight: 700 }}>합계</td>
                    <td></td>
                    <td style={{ fontWeight: 700 }}>{productData.reduce((s, r) => s + r.orderCount, 0)}건</td>
                    <td style={{ fontWeight: 700 }}>{productData.reduce((s, r) => s + r.itemCount, 0)}개</td>
                    <td style={{ fontWeight: 700 }}>{productData.reduce((s, r) => s + r.revenue, 0).toLocaleString()}원</td>
                    <td></td>
                  </tr>
                )}
                {productData.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: "40px 0", color: "var(--color-text-muted)" }}>데이터 없음</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
