import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { CartItem, Order, OrderStatus, Product } from "@/types";

const COLLECTION = "orders";

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  const q = query(collection(db, COLLECTION), where("userId", "==", userId));
  const snapshot = await getDocs(q);
  const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAllOrders(): Promise<Order[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
}

async function adjustStock(items: CartItem[], direction: 1 | -1): Promise<void> {
  const grouped = new Map<string, CartItem[]>();
  for (const item of items) {
    const list = grouped.get(item.productId) ?? [];
    list.push(item);
    grouped.set(item.productId, list);
  }

  for (const [productId, cartItems] of grouped) {
    const snap = await getDoc(doc(db, "products", productId));
    if (!snap.exists()) continue;
    const product = { id: snap.id, ...snap.data() } as Product;

    const updatedOptions = product.options.map((opt) => ({
      ...opt,
      subOptions: opt.subOptions.map((sub) => {
        const matched = cartItems.find(
          (ci) => ci.optionId === opt.id && ci.subOptionId === sub.id
        );
        if (!matched) return sub;
        return { ...sub, stock: Math.max(0, sub.stock + matched.quantity * direction) };
      }),
    }));

    await updateDoc(doc(db, "products", productId), { options: updatedOptions });
  }
}

export async function addOrder(order: Omit<Order, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), order);
  await adjustStock(order.items, -1);
  return docRef.id;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  adminNote?: string,
  userCancelReason?: string,
): Promise<void> {
  if (status === "cancelled") {
    const orderSnap = await getDoc(doc(db, COLLECTION, id));
    if (orderSnap.exists()) {
      const order = orderSnap.data() as Order;
      if (order.status !== "cancelled") {
        await adjustStock(order.items, 1);
      }
    }
  }

  const data: Record<string, string> = { status, updatedAt: new Date().toISOString() };
  if (adminNote !== undefined) data.adminNote = adminNote;
  if (userCancelReason !== undefined) data.userCancelReason = userCancelReason;
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function getFrequentlyBoughtWith(productId: string): Promise<string[]> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  const orders = snapshot.docs.map((d) => d.data() as Order);

  const countMap = new Map<string, number>();
  for (const order of orders) {
    const hasProduct = order.items.some((item) => item.productId === productId);
    if (!hasProduct) continue;
    for (const item of order.items) {
      if (item.productId === productId) continue;
      countMap.set(item.productId, (countMap.get(item.productId) ?? 0) + 1);
    }
  }

  return [...countMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => id);
}
