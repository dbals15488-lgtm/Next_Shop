import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Review } from "@/types";

const COLLECTION = "reviews";

export async function getReviewsByProduct(productId: string): Promise<Review[]> {
  const q = query(
    collection(db, COLLECTION),
    where("productId", "==", productId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Review);
}

export async function addReview(review: Omit<Review, "id">): Promise<string> {
  const data = Object.fromEntries(
    Object.entries(review).filter(([, v]) => v !== undefined)
  );
  const docRef = await addDoc(collection(db, COLLECTION), data);
  return docRef.id;
}

export async function deleteReview(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function hasUserReviewed(productId: string, userId: string): Promise<boolean> {
  const q = query(
    collection(db, COLLECTION),
    where("productId", "==", productId),
    where("userId", "==", userId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
}
