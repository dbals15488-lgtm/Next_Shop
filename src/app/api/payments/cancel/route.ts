import { NextRequest, NextResponse } from "next/server";

const SECRET_KEY = process.env.TOSS_SECRET_KEY!;

export async function POST(req: NextRequest) {
  const { paymentKey, cancelReason } = await req.json();

  const res = await fetch(`https://api.tosspayments.com/v1/payments/${paymentKey}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${SECRET_KEY}:`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ cancelReason }),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json({ error: data.message ?? "결제 취소 실패" }, { status: res.status });
  }

  return NextResponse.json(data);
}
