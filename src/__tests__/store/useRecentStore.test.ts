import { useRecentStore } from "@/store/useRecentStore";

beforeEach(() => {
  useRecentStore.setState({ items: [] });
});

describe("useRecentStore", () => {
  describe("addItem", () => {
    it("최근 본 상품을 추가한다", () => {
      useRecentStore.getState().addItem({
        productId: "p1",
        productName: "상품1",
        thumbnail: "/img1.jpg",
        price: 10000,
        category: "상의",
      });
      expect(useRecentStore.getState().items).toHaveLength(1);
      expect(useRecentStore.getState().items[0].productName).toBe("상품1");
    });

    it("viewedAt이 자동으로 추가된다", () => {
      useRecentStore.getState().addItem({
        productId: "p1",
        productName: "상품1",
        thumbnail: "/img1.jpg",
        price: 10000,
        category: "상의",
      });
      expect(useRecentStore.getState().items[0].viewedAt).toBeDefined();
    });

    it("같은 상품을 다시 보면 맨 앞으로 이동한다", () => {
      useRecentStore.getState().addItem({
        productId: "p1",
        productName: "상품1",
        thumbnail: "/img1.jpg",
        price: 10000,
        category: "상의",
      });
      useRecentStore.getState().addItem({
        productId: "p2",
        productName: "상품2",
        thumbnail: "/img2.jpg",
        price: 20000,
        category: "하의",
      });
      useRecentStore.getState().addItem({
        productId: "p1",
        productName: "상품1",
        thumbnail: "/img1.jpg",
        price: 10000,
        category: "상의",
      });
      expect(useRecentStore.getState().items).toHaveLength(2);
      expect(useRecentStore.getState().items[0].productId).toBe("p1");
    });

    it("최대 10개까지만 저장된다", () => {
      for (let i = 0; i < 15; i++) {
        useRecentStore.getState().addItem({
          productId: `p${i}`,
          productName: `상품${i}`,
          thumbnail: `/img${i}.jpg`,
          price: 10000,
          category: "상의",
        });
      }
      expect(useRecentStore.getState().items).toHaveLength(10);
      expect(useRecentStore.getState().items[0].productId).toBe("p14");
    });
  });

  describe("clearItems", () => {
    it("최근 본 상품을 모두 삭제한다", () => {
      useRecentStore.getState().addItem({
        productId: "p1",
        productName: "상품1",
        thumbnail: "/img1.jpg",
        price: 10000,
        category: "상의",
      });
      useRecentStore.getState().clearItems();
      expect(useRecentStore.getState().items).toHaveLength(0);
    });
  });
});
