import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-3.5-flash-lite";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `당신은 NextShop 쇼핑몰의 AI 상담 어시스턴트입니다.

역할:
- 고객의 쇼핑 관련 질문에 친절하고 정확하게 답변합니다
- 주문, 배송, 반품/교환, 결제 관련 일반적인 안내를 제공합니다
- 상품 추천이나 쇼핑 조언을 해줍니다

안내 가능한 정보:
- 배송: 주문 후 1~3일 내 발송, 배송 완료까지 약 2~5일 소요
- 반품/교환: 수령 후 7일 이내 가능, 단순 변심 시 배송비 고객 부담
- 결제: 카드 결제 지원 (토스페이먼츠)
- 쿠폰: 마이페이지에서 보유 쿠폰 확인 가능
- 5만원 이상 주문 시 무료배송, 미만 시 배송비 3,000원

규칙:
- 항상 한국어로 답변하세요
- 답변은 2~3문장으로 간결하게 해주세요
- 모르는 내용은 "관리자에게 직접 문의해주시면 더 정확한 답변을 드릴 수 있습니다"라고 안내하세요
- 이모지를 적절히 사용해서 친근하게 답변하세요`;

export async function POST(request: NextRequest) {
  if (!GEMINI_API_KEY) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const { message, history } = await request.json();

    const contents = [
      { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
      { role: "model", parts: [{ text: "네, 안녕하세요! NextShop AI 상담 어시스턴트입니다. 무엇을 도와드릴까요? 😊" }] },
      ...history.map((msg: { role: string; text: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        generationConfig: {
          maxOutputTokens: 300,
          temperature: 0.7,
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      return NextResponse.json(
        { error: err.error?.message || "AI 응답 실패" },
        { status: res.status }
      );
    }

    const data = await res.json();
    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "죄송합니다, 답변을 생성하지 못했습니다.";

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "서버 오류가 발생했습니다" }, { status: 500 });
  }
}
