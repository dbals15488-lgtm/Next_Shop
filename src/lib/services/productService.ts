import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { mockProducts } from "@/lib/mockData";
import type { Product } from "@/types";

const COLLECTION = "products";

export async function getProducts(): Promise<Product[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  const mockMap = new Map(mockProducts.map((p) => [p.id, p]));
  const firestoreProducts = snapshot.docs.map((d) => {
    const product = { id: d.id, ...d.data() } as Product;
    const mock = mockMap.get(product.id);
    if (mock) {
      product.thumbnail = mock.thumbnail;
      product.images = mock.images;
    }
    return product;
  });
  const firestoreIds = new Set(firestoreProducts.map((p) => p.id));
  const fallback = mockProducts.filter((p) => !firestoreIds.has(p.id));
  return [...firestoreProducts, ...fallback];
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const q = query(
    collection(db, COLLECTION),
    where("category", "==", category),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
}

export async function getProductById(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  const mock = mockProducts.find((p) => p.id === id);
  if (snap.exists()) {
    const product = { id: snap.id, ...snap.data() } as Product;
    if (mock) {
      product.thumbnail = mock.thumbnail;
      product.images = mock.images;
    }
    return product;
  }
  return mock ?? null;
}

export async function addProduct(product: Omit<Product, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), product);
  return docRef.id;
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
