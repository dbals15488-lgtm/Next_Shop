import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Order, OrderStatus } from "@/types";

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

export async function addOrder(order: Omit<Order, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), order);
  return docRef.id;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  adminNote?: string,
  userCancelReason?: string,
): Promise<void> {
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
