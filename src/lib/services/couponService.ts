import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Coupon } from "@/types";

const COLLECTION = "coupons";

export async function getCoupons(): Promise<Coupon[]> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Coupon);
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const q = query(collection(db, COLLECTION), where("code", "==", code), where("isActive", "==", true));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  return { id: d.id, ...d.data() } as Coupon;
}

export async function addCoupon(coupon: Omit<Coupon, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), coupon);
  return docRef.id;
}

export async function updateCoupon(id: string, data: Partial<Coupon>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deleteCoupon(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
