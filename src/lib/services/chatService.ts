import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { ChatRoom, ChatMessage } from "@/types";

const ROOMS = "chatRooms";

function messagesRef(roomId: string) {
  return collection(db, ROOMS, roomId, "messages");
}

export async function getOrCreateRoom(userId: string, userName: string): Promise<string> {
  const roomRef = doc(db, ROOMS, userId);
  const snap = await getDoc(roomRef);
  if (snap.exists()) return snap.id;

  await setDoc(roomRef, {
    userId,
    userName,
    lastMessage: "",
    updatedAt: new Date().toISOString(),
    isActive: true,
  });
  return userId;
}

export async function getAllRooms(): Promise<ChatRoom[]> {
  const q = query(collection(db, ROOMS), orderBy("updatedAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as ChatRoom);
}

export function subscribeToRooms(callback: (rooms: ChatRoom[]) => void): Unsubscribe {
  const q = query(collection(db, ROOMS), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const rooms = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as ChatRoom);
    callback(rooms);
  });
}

export async function sendMessage(
  roomId: string,
  senderId: string,
  senderName: string,
  message: string
): Promise<void> {
  await addDoc(messagesRef(roomId), {
    roomId,
    senderId,
    senderName,
    message,
    createdAt: new Date().toISOString(),
    isRead: false,
  });

  await updateDoc(doc(db, ROOMS, roomId), {
    lastMessage: message,
    updatedAt: new Date().toISOString(),
  });
}

export function subscribeToMessages(
  roomId: string,
  callback: (messages: ChatMessage[]) => void
): Unsubscribe {
  const q = query(messagesRef(roomId), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as ChatMessage);
    callback(messages);
  });
}
