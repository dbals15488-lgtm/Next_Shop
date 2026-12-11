"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getOrCreateRoom,
  sendMessage,
  subscribeToMessages,
} from "@/lib/services/chatService";
import type { ChatMessage } from "@/types";
import styles from "./page.module.css";

export default function ChatPage() {
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let unsubscribe: (() => void) | null = null;

    async function init() {
      const id = await getOrCreateRoom(user!.uid, user!.name || "사용자");
      setRoomId(id);
      unsubscribe = subscribeToMessages(id, (msgs) => {
        setMessages(msgs);
        setLoading(false);
      });
    }
    init();

    return () => {
      unsubscribe?.();
    };
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !roomId || !user) return;
    const msg = input.trim();
    setInput("");
    await sendMessage(roomId, user.uid, user.name || "사용자", msg);
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.loginRequired}>
          <p>1:1 상담은 로그인 후 이용 가능합니다</p>
          <Link href="/auth/login" className={styles.loginLink}>
            로그인하기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.chatBox}>
        <div className={styles.chatHeader}>
          <h1 className={styles.chatTitle}>1:1 상담</h1>
          <p className={styles.chatDesc}>
            궁금한 점을 남겨주시면 관리자가 답변드립니다
          </p>
        </div>

        <div className={styles.messageArea}>
          {loading ? (
            <p className={styles.emptyText}>로딩 중...</p>
          ) : messages.length === 0 ? (
            <p className={styles.emptyText}>
              아직 대화 내용이 없습니다. 메시지를 보내보세요!
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`${styles.messageBubble} ${
                  msg.senderId === user.uid ? styles.mine : styles.theirs
                }`}
              >
                {msg.senderId !== user.uid && (
                  <span className={styles.senderName}>관리자</span>
                )}
                <div className={styles.bubbleContent}>{msg.message}</div>
                <span className={styles.messageTime}>
                  {msg.createdAt.slice(5, 16).replace("T", " ")}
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
            placeholder="메시지를 입력하세요..."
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
      </div>
    </div>
  );
}
