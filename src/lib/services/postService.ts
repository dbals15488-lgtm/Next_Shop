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
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Post, PostCategory } from "@/types";

const COLLECTION = "posts";

export async function getPosts(): Promise<Post[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Post);
}

export async function getPostsByCategory(category: PostCategory): Promise<Post[]> {
  const q = query(
    collection(db, COLLECTION),
    where("category", "==", category),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Post);
}

export async function getPostById(id: string): Promise<Post | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Post;
}

export async function addPost(post: Omit<Post, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), post);
  return docRef.id;
}

export async function updatePost(id: string, data: Partial<Post>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function incrementViews(id: string): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { views: increment(1) });
}
