import { collection, getDocs, doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { mockProducts } from "@/lib/mockData";
import type { Order } from "@/types";

export async function seedProducts() {
  const snapshot = await getDocs(collection(db, "products"));
  if (!snapshot.empty) return false;

  for (const product of mockProducts) {
    const { id, ...data } = product;
    await setDoc(doc(db, "products", id), data);
  }
  return true;
}

export async function seedPosts() {
  const snapshot = await getDocs(collection(db, "posts"));
  if (!snapshot.empty) return false;

  const posts = [
    { title: "겨울 세일 안내 — 전 상품 10% 할인!", content: "12월 한 달간 전 상품 10% 할인 이벤트를 진행합니다.", category: "notice", authorId: "admin", authorName: "관리자", views: 234, createdAt: "2026-12-01", updatedAt: "2026-12-01" },
    { title: "대설 지역 배송 지연 안내", content: "대설로 인해 일부 지역 배송이 지연될 수 있습니다.", category: "notice", authorId: "admin", authorName: "관리자", views: 156, createdAt: "2026-12-05", updatedAt: "2026-12-05" },
    { title: "배송비 무료 기준이 어떻게 되나요?", content: "일정 금액 이상이면 무료 배송인지 궁금합니다.", category: "qna", authorId: "user1", authorName: "김민수", views: 42, createdAt: "2026-12-08", updatedAt: "2026-12-08" },
    { title: "선물 포장 가능한가요?", content: "선물용으로 구매하려는데 포장 서비스가 있는지 알고 싶습니다.", category: "qna", authorId: "user2", authorName: "박서준", views: 89, createdAt: "2026-12-07", updatedAt: "2026-12-07" },
    { title: "사이즈 문의 — M이랑 L 차이가 많이 나나요?", content: "니트 가디건 M이랑 L 중에 고민이에요.", category: "qna", authorId: "user3", authorName: "이지은", views: 18, createdAt: "2026-12-09", updatedAt: "2026-12-09" },
    { title: "교환 접수 했는데 언제 처리되나요?", content: "12월 8일에 교환 접수했는데 아직 연락이 없어요.", category: "qna", authorId: "user4", authorName: "최유진", views: 7, createdAt: "2026-12-10", updatedAt: "2026-12-10" },
  ];

  for (let i = 0; i < posts.length; i++) {
    await setDoc(doc(db, "posts", `post-${i + 1}`), posts[i]);
  }
  return true;
}

export async function seedOrders(userId: string) {
  const snapshot = await getDocs(collection(db, "orders"));
  if (!snapshot.empty) return false;

  const orders: Omit<Order, "id">[] = [
    {
      userId,
      items: [
        { productId: "1", productName: "오버핏 니트 가디건", thumbnail: "", optionId: "opt1", optionName: "블랙", subOptionId: "sub2", subOptionName: "M", price: 45000, quantity: 1 },
      ],
      totalPrice: 45000,
      discountAmount: 0,
      finalPrice: 45000,
      status: "shipping",
      paymentKey: "pay_001",
      address: { name: "홍길동", phone: "010-1234-5678", zipCode: "06234", address: "서울시 강남구", detailAddress: "101호" },
      createdAt: "2026-12-08",
      updatedAt: "2026-12-09",
    },
    {
      userId,
      items: [
        { productId: "3", productName: "베이직 라운드 티셔츠", thumbnail: "", optionId: "opt4", optionName: "블랙", subOptionId: "sub10", subOptionName: "S", price: 15000, quantity: 2 },
      ],
      totalPrice: 30000,
      discountAmount: 0,
      finalPrice: 33000,
      status: "delivered",
      paymentKey: "pay_002",
      address: { name: "홍길동", phone: "010-1234-5678", zipCode: "06234", address: "서울시 강남구", detailAddress: "101호" },
      createdAt: "2026-12-01",
      updatedAt: "2026-12-05",
    },
    {
      userId,
      items: [
        { productId: "5", productName: "레더 토트백", thumbnail: "", optionId: "opt9", optionName: "블랙", subOptionId: "sub19", subOptionName: "FREE", price: 68000, quantity: 1 },
      ],
      totalPrice: 68000,
      discountAmount: 0,
      finalPrice: 68000,
      status: "cancelled",
      paymentKey: "pay_003",
      address: { name: "홍길동", phone: "010-1234-5678", zipCode: "06234", address: "서울시 강남구", detailAddress: "101호" },
      createdAt: "2026-11-25",
      updatedAt: "2026-11-26",
    },
  ];

  for (let i = 0; i < orders.length; i++) {
    await setDoc(doc(db, "orders", `order-${i + 1}`), orders[i]);
  }
  return true;
}
