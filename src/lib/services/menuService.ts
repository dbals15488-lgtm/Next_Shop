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
import type { MenuItem } from "@/types";

const COLLECTION = "menus";

export async function getMenus(): Promise<MenuItem[]> {
  const q = query(collection(db, COLLECTION), orderBy("order", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuItem);
}

export async function addMenu(menu: Omit<MenuItem, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), menu);
  return docRef.id;
}

export async function updateMenu(id: string, data: Partial<MenuItem>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deleteMenu(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
