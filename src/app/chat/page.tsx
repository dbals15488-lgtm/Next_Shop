"use client";

import { useState, useRef, useEffect } from "react";
import type { ChatMessage } from "@/types";
import styles from "./page.module.css";

type ChatMode = "ai" | "admin";

const quickQuestions = [
  "배송은 얼마나 걸리나요?",
  "교환/반품 방법이 궁금해요",
  "쿠폰은 어떻게 사용하나요?",
  "재입고 알림 받을 수 있나요?",
];

const aiResponses: Record<string, string> = {
  배송: "일반 배송은 2~3일, 도서산간 지역은 5~7일 정도 소요됩니다. 50,000원 이상 주문 시 무료배송입니다!",
  교환: "교환/반품은 상품 수령 후 7일 이내 가능합니다. 마이페이지 > 주문내역에서 신청해주세요.",
  반품: "교환/반품은 상품 수령 후 7일 이내 가능합니다. 마이페이지 > 주문내역에서 신청해주세요.",
  쿠폰: "쿠폰은 주문 시 결제 단계에서 적용 가능합니다. 마이페이지 > 쿠폰함에서 보유 쿠폰을 확인해보세요!",
  재입고: "상품 상세 페이지에서 '재입고 알림' 버튼을 누르시면, 재입고 시 알림을 받으실 수 있습니다.",
  가격: "상품 가격은 각 상품 상세 페이지에서 확인하실 수 있습니다. 현재 진행 중인 할인 이벤트도 확인해보세요!",
};

function getAIResponse(message: string): string {
  for (const [keyword, response] of Object.entries(aiResponses)) {
    if (message.includes(keyword)) return response;
  }
  return "죄송합니다, 정확한 답변을 드리기 어렵습니다. 1:1 상담으로 전환하시면 상담원이 도와드리겠습니다!";
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatPage() {
  const [mode, setMode] = useState<ChatMode>("ai");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    setMessages([
      {
        id: "init",
        roomId: "room1",
        senderId: "bot",
        senderName: "NextShop AI",
        message: "안녕하세요! NextShop AI 상담봇입니다. 무엇을 도와드릴까요?",
        createdAt: new Date().toISOString(),
        isRead: true,
      },
    ]);
  }, []);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function handleSend() {
    const text = input.trim();
    if (!text) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      roomId: "room1",
      senderId: "user1",
      senderName: "나",
      message: text,
      createdAt: new Date().toISOString(),
      isRead: true,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    if (mode === "ai") {
      setIsTyping(true);
      setTimeout(() => {
        const botMessage: ChatMessage = {
          id: `msg-${Date.now()}-bot`,
          roomId: "room1",
          senderId: "bot",
          senderName: "NextShop AI",
          message: getAIResponse(text),
          createdAt: new Date().toISOString(),
          isRead: true,
        };
        setMessages((prev) => [...prev, botMessage]);
        setIsTyping(false);
      }, 1000);
    }
  }

  function handleQuickAction(question: string) {
    setInput(question);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function switchMode(newMode: ChatMode) {
    setMode(newMode);
    const notice: ChatMessage = {
      id: `notice-${Date.now()}`,
      roomId: "room1",
      senderId: "system",
      senderName: "시스템",
      message: newMode === "ai" ? "AI 상담봇으로 전환되었습니다." : "1:1 상담원 연결을 요청합니다. 잠시만 기다려주세요.",
      createdAt: new Date().toISOString(),
      isRead: true,
    };
    setMessages((prev) => [...prev, notice]);
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>상담</h1>

      <div className={styles.modeToggle}>
        <button
          className={`${styles.modeButton} ${mode === "ai" ? styles.modeButtonActive : ""}`}
          onClick={() => mode !== "ai" && switchMode("ai")}
        >
          AI 상담
        </button>
        <button
          className={`${styles.modeButton} ${mode === "admin" ? styles.modeButtonActive : ""}`}
          onClick={() => mode !== "admin" && switchMode("admin")}
        >
          1:1 상담
        </button>
      </div>

      <div className={styles.chatWindow}>
        <div className={styles.messages}>
          {messages.map((msg) => {
            const isUser = msg.senderId === "user1";
            const isBot = msg.senderId === "bot";
            const messageStyle = isUser
              ? styles.messageUser
              : isBot
                ? styles.messageBot
                : styles.messageAdmin;

            return (
              <div key={msg.id} className={`${styles.message} ${messageStyle}`}>
                {!isUser && <div className={styles.messageSender}>{msg.senderName}</div>}
                {msg.message}
                <div className={styles.messageTime}>{formatTime(new Date(msg.createdAt))}</div>
              </div>
            );
          })}
          {isTyping && <div className={styles.typing}>AI가 답변을 작성 중...</div>}
          <div ref={messagesEndRef} />
        </div>

        {mode === "ai" && (
          <div className={styles.quickActions}>
            {quickQuestions.map((q) => (
              <button key={q} className={styles.quickAction} onClick={() => handleQuickAction(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        <div className={styles.inputArea}>
          <input
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={mode === "ai" ? "AI에게 질문하세요..." : "상담원에게 메시지를 입력하세요..."}
          />
          <button className={styles.sendButton} onClick={handleSend} disabled={!input.trim()}>
            전송
          </button>
        </div>
      </div>
    </div>
  );
}
