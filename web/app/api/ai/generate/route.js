import { NextResponse } from "next/server";

export async function POST(request) {
  const payload = await request.json();
  const response = await fetch("http://127.0.0.1:28080/api/ai/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
