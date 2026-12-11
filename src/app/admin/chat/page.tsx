"use client";

import { useState, useEffect, useRef } from "react";
import {
  subscribeToRooms,
  sendMessage,
  subscribeToMessages,
} from "@/lib/services/chatService";
import { useAuthStore } from "@/store/useAuthStore";
import type { ChatRoom, ChatMessage } from "@/types";
import styles from "./page.module.css";

export default function AdminChatPage() {
  const user = useAuthStore((s) => s.user);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeToRooms((r) => {
      setRooms(r);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedRoom) return;
    const unsubscribe = subscribeToMessages(selectedRoom.id, setMessages);
    return () => unsubscribe();
  }, [selectedRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !selectedRoom || !user) return;
    const msg = input.trim();
    setInput("");
    await sendMessage(selectedRoom.id, user.uid, "관리자", msg);
  }

  function formatTime(dateStr: string) {
    if (!dateStr) return "";
    return dateStr.slice(5, 16).replace("T", " ");
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>상담 관리</h1>

      <div className={styles.chatLayout}>
        <aside className={styles.roomList}>
          <h2 className={styles.roomListTitle}>상담 목록</h2>
          {loading ? (
            <p className={styles.emptyMsg}>로딩 중...</p>
          ) : rooms.length === 0 ? (
            <p className={styles.emptyMsg}>상담 내역이 없습니다</p>
          ) : (
            rooms.map((room) => (
              <button
                key={room.id}
                className={`${styles.roomItem} ${
                  selectedRoom?.id === room.id ? styles.roomItemActive : ""
                }`}
                onClick={() => setSelectedRoom(room)}
              >
                <div className={styles.roomInfo}>
                  <span className={styles.roomUser}>{room.userName}</span>
                  <span className={styles.roomTime}>
                    {formatTime(room.updatedAt)}
                  </span>
                </div>
                <p className={styles.roomLastMsg}>
                  {room.lastMessage || "대화 없음"}
                </p>
              </button>
            ))
          )}
        </aside>

        <section className={styles.chatArea}>
          {!selectedRoom ? (
            <div className={styles.noRoom}>
              <p>왼쪽에서 상담을 선택하세요</p>
            </div>
          ) : (
            <>
              <div className={styles.chatHeader}>
                <h3 className={styles.chatUser}>{selectedRoom.userName}</h3>
              </div>

              <div className={styles.messageArea}>
                {messages.length === 0 ? (
                  <p className={styles.emptyMsg}>메시지가 없습니다</p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`${styles.messageBubble} ${
                        msg.senderId === selectedRoom.userId
                          ? styles.theirs
                          : styles.mine
                      }`}
                    >
                      <span className={styles.senderName}>
                        {msg.senderId === selectedRoom.userId
                          ? selectedRoom.userName
                          : "관리자"}
                      </span>
                      <div className={styles.bubbleContent}>{msg.message}</div>
                      <span className={styles.messageTime}>
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className={styles.inputArea}>
                <input
                  className={styles.chatInput}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="답변을 입력하세요..."
                  maxLength={500}
                />
                <button
                  type="submit"
                  className={styles.sendBtn}
                  disabled={!input.trim()}
                >
                  전송
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
