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

const AI_SENDER_ID = "ai-assistant";

export default function ChatPage() {
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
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

  async function getAiReply(userMessage: string, chatHistory: ChatMessage[]) {
    const history = chatHistory.slice(-10).map((m) => ({
      role: m.senderId === AI_SENDER_ID ? "model" : "user",
      text: m.message,
    }));

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage, history }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.reply as string;
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !roomId || !user || aiLoading) return;
    const msg = input.trim();
    setInput("");

    await sendMessage(roomId, user.uid, user.name || "사용자", msg);

    setAiLoading(true);
    try {
      const reply = await getAiReply(msg, messages);
      if (reply) {
        await sendMessage(roomId, AI_SENDER_ID, "AI 어시스턴트", reply);
      }
    } catch {
      // AI 실패 시 무시 — 관리자가 직접 답변 가능
    } finally {
      setAiLoading(false);
    }
  }

  function getSenderLabel(senderId: string) {
    if (senderId === AI_SENDER_ID) return "AI 어시스턴트";
    if (senderId === user?.uid) return "";
    return "관리자";
  }

  const isAdmin = useAuthStore((s) => s.isAdmin);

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

  if (isAdmin()) {
    return (
      <div className={styles.container}>
        <div className={styles.loginRequired}>
          <p>관리자 계정입니다. 상담 관리 페이지에서 사용자 문의를 확인하세요.</p>
          <Link href="/admin/chat" className={styles.loginLink}>
            상담 관리 페이지로 이동
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.chatBox}>
        <div className={styles.chatHeader}>
          <div>
            <h1 className={styles.chatTitle}>1:1 상담</h1>
            <p className={styles.chatDesc}>
              AI 어시스턴트가 즉시 답변드리며, 추가 문의는 관리자가 답변합니다
            </p>
          </div>
        </div>

        <div className={styles.messageArea}>
          {loading ? (
            <p className={styles.emptyText}>로딩 중...</p>
          ) : messages.length === 0 ? (
            <p className={styles.emptyText}>
              아직 대화 내용이 없습니다. 메시지를 보내보세요!
            </p>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === user.uid;
              const isAi = msg.senderId === AI_SENDER_ID;
              return (
                <div
                  key={msg.id}
                  className={`${styles.messageBubble} ${isMine ? styles.mine : styles.theirs} ${isAi ? styles.ai : ""}`}
                >
                  {!isMine && (
                    <span className={`${styles.senderName} ${isAi ? styles.aiName : ""}`}>
                      {getSenderLabel(msg.senderId)}
                    </span>
                  )}
                  <div className={`${styles.bubbleContent} ${isAi ? styles.aiBubble : ""}`}>
                    {msg.message}
                  </div>
                  <span className={styles.messageTime}>
                    {msg.createdAt.slice(5, 16).replace("T", " ")}
                  </span>
                </div>
              );
            })
          )}
          {aiLoading && (
            <div className={`${styles.messageBubble} ${styles.theirs} ${styles.ai}`}>
              <span className={`${styles.senderName} ${styles.aiName}`}>AI 어시스턴트</span>
              <div className={`${styles.bubbleContent} ${styles.aiBubble}`}>
                <span className={styles.typing}>답변 생성 중...</span>
              </div>
            </div>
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
            disabled={aiLoading}
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!input.trim() || aiLoading}
          >
            전송
          </button>
        </form>
      </div>
    </div>
  );
}
