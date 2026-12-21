import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Banner } from "@/types";

const COLLECTION = "banners";

export async function getBanners(): Promise<Banner[]> {
  const q = query(collection(db, COLLECTION), orderBy("order", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Banner);
}

export async function getActiveBanners(): Promise<Banner[]> {
  const all = await getBanners();
  const today = new Date().toISOString().slice(0, 10);
  return all.filter((b) => {
    if (!b.isActive) return false;
    if (b.exposureStart && today < b.exposureStart) return false;
    if (b.exposureEnd && today > b.exposureEnd) return false;
    return true;
  });
}

export async function addBanner(banner: Omit<Banner, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), banner);
  return docRef.id;
}

export async function updateBanner(id: string, data: Partial<Banner>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deleteBanner(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
