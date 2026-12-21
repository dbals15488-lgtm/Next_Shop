import { useCartStore } from "@/store/useCartStore";
import type { CartItem } from "@/types";

const mockItem: CartItem = {
  productId: "product-1",
  productName: "테스트 상품",
  thumbnail: "/test.jpg",
  optionId: "opt-1",
  optionName: "블랙",
  subOptionId: "sub-1",
  subOptionName: "M",
  price: 10000,
  quantity: 1,
};

const mockItem2: CartItem = {
  productId: "product-2",
  productName: "테스트 상품 2",
  thumbnail: "/test2.jpg",
  optionId: "opt-2",
  optionName: "화이트",
  subOptionId: "sub-2",
  subOptionName: "L",
  price: 20000,
  quantity: 2,
};

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe("useCartStore", () => {
  describe("addItem", () => {
    it("새 상품을 장바구니에 추가한다", () => {
      useCartStore.getState().addItem(mockItem);
      expect(useCartStore.getState().items).toHaveLength(1);
      expect(useCartStore.getState().items[0].productName).toBe("테스트 상품");
    });

    it("같은 상품+옵션을 추가하면 수량이 합산된다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().addItem({ ...mockItem, quantity: 3 });
      expect(useCartStore.getState().items).toHaveLength(1);
      expect(useCartStore.getState().items[0].quantity).toBe(4);
    });

    it("같은 상품이지만 다른 옵션이면 별도 항목으로 추가된다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().addItem({ ...mockItem, optionId: "opt-different", optionName: "레드" });
      expect(useCartStore.getState().items).toHaveLength(2);
    });
  });

  describe("removeItem", () => {
    it("장바구니에서 상품을 제거한다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().addItem(mockItem2);
      useCartStore.getState().removeItem("product-1", "opt-1", "sub-1");
      expect(useCartStore.getState().items).toHaveLength(1);
      expect(useCartStore.getState().items[0].productId).toBe("product-2");
    });
  });

  describe("updateQuantity", () => {
    it("수량을 변경한다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().updateQuantity("product-1", "opt-1", "sub-1", 5);
      expect(useCartStore.getState().items[0].quantity).toBe(5);
    });

    it("수량은 최소 1이다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().updateQuantity("product-1", "opt-1", "sub-1", 0);
      expect(useCartStore.getState().items[0].quantity).toBe(1);
    });

    it("음수 수량도 1로 처리된다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().updateQuantity("product-1", "opt-1", "sub-1", -3);
      expect(useCartStore.getState().items[0].quantity).toBe(1);
    });
  });

  describe("clearCart", () => {
    it("장바구니를 비운다", () => {
      useCartStore.getState().addItem(mockItem);
      useCartStore.getState().addItem(mockItem2);
      useCartStore.getState().clearCart();
      expect(useCartStore.getState().items).toHaveLength(0);
    });
  });

  describe("getTotalPrice", () => {
    it("총 가격을 계산한다", () => {
      useCartStore.getState().addItem(mockItem); // 10000 * 1
      useCartStore.getState().addItem(mockItem2); // 20000 * 2
      expect(useCartStore.getState().getTotalPrice()).toBe(50000);
    });

    it("장바구니가 비어있으면 0이다", () => {
      expect(useCartStore.getState().getTotalPrice()).toBe(0);
    });
  });

  describe("getTotalCount", () => {
    it("총 수량을 계산한다", () => {
      useCartStore.getState().addItem(mockItem); // 1
      useCartStore.getState().addItem(mockItem2); // 2
      expect(useCartStore.getState().getTotalCount()).toBe(3);
    });
  });
});
