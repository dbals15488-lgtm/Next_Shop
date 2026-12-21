import { useWishStore } from "@/store/useWishStore";

beforeEach(() => {
  useWishStore.setState({ items: [] });
});

describe("useWishStore", () => {
  describe("toggle", () => {
    it("위시리스트에 상품을 추가한다", () => {
      useWishStore.getState().toggle("product-1");
      expect(useWishStore.getState().items).toContain("product-1");
    });

    it("이미 있는 상품을 토글하면 제거한다", () => {
      useWishStore.getState().toggle("product-1");
      useWishStore.getState().toggle("product-1");
      expect(useWishStore.getState().items).not.toContain("product-1");
    });

    it("여러 상품을 추가할 수 있다", () => {
      useWishStore.getState().toggle("product-1");
      useWishStore.getState().toggle("product-2");
      useWishStore.getState().toggle("product-3");
      expect(useWishStore.getState().items).toHaveLength(3);
    });
  });

  describe("has", () => {
    it("위시리스트에 있는 상품은 true를 반환한다", () => {
      useWishStore.getState().toggle("product-1");
      expect(useWishStore.getState().has("product-1")).toBe(true);
    });

    it("위시리스트에 없는 상품은 false를 반환한다", () => {
      expect(useWishStore.getState().has("product-1")).toBe(false);
    });
  });

  describe("clear", () => {
    it("위시리스트를 비운다", () => {
      useWishStore.getState().toggle("product-1");
      useWishStore.getState().toggle("product-2");
      useWishStore.getState().clear();
      expect(useWishStore.getState().items).toHaveLength(0);
    });
  });
});
