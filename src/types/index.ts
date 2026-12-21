// ── 상품 ──
export interface ProductOption {
  id: string;
  name: string; // "블랙", "화이트" 등
  subOptions: SubOption[];
}

export interface SubOption {
  id: string;
  name: string; // "S", "M", "L" 등
  stock: number;
  price: number; // 추가 금액 (0이면 추가 없음)
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  images: string[];
  thumbnail: string;
  detailImages?: string[];
  options: ProductOption[];
  exposureStart?: string;
  exposureEnd?: string;
  createdAt: string;
  updatedAt: string;
}

// ── 장바구니 ──
export interface CartItem {
  productId: string;
  productName: string;
  thumbnail: string;
  optionId: string;
  optionName: string;
  subOptionId: string;
  subOptionName: string;
  price: number;
  quantity: number;
}

// ── 주문 ──
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipping"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "exchange_requested";

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalPrice: number;
  discountAmount: number;
  finalPrice: number;
  status: OrderStatus;
  paymentKey: string;
  address: Address;
  couponId?: string;
  adminNote?: string;
  userCancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  name: string;
  phone: string;
  zipCode: string;
  address: string;
  detailAddress: string;
}

// ── 쿠폰 ──
export type CouponType = "percent" | "fixed";

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number; // % 또는 원
  minOrderAmount: number;
  expiresAt: string;
  isActive: boolean;
}

// ── 유저 ──
export type UserRole = "buyer" | "admin";

export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

// ── 채팅 ──
export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface ChatRoom {
  id: string;
  userId: string;
  userName: string;
  lastMessage: string;
  updatedAt: string;
  isActive: boolean;
}

// ── 리뷰 ──
export interface Review {
  id: string;
  userId: string;
  userName: string;
  productId: string;
  rating: number;
  content: string;
  images?: string[];
  createdAt: string;
}

// ── 배너 ──
export interface Banner {
  id: string;
  title: string;
  pcImage: string;
  mobileImage: string;
  link: string;
  order: number;
  isActive: boolean;
  exposureStart: string;
  exposureEnd: string;
  createdAt: string;
}

// ── 메뉴 ──
export type MenuType = "product" | "board";

export interface MenuItem {
  id: string;
  label: string;
  type: MenuType;
  category?: string;
  href: string;
  order: number;
  isActive: boolean;
}

// ── 게시물 ──
export type PostCategory = "notice" | "qna";

export interface Post {
  id: string;
  title: string;
  content: string;
  category: PostCategory;
  authorId: string;
  authorName: string;
  views: number;
  createdAt: string;
  updatedAt: string;
}
