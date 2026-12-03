import { NextResponse } from "next/server";
import { getAI, safeJson, TEXT_MODEL, withTimeout } from "@/lib/ai";
import { advisorSystemPrompt, buildQuoteFromAction, demoAdvisorReply, type AdvisorReply, type ChatMessage } from "@/lib/knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m): m is { role: string; content: string } => !!m && typeof m === "object" && typeof (m as ChatMessage).content === "string")
    .map((m) => ({ role: m.role === "assistant" ? ("assistant" as const) : ("user" as const), content: m.content.slice(0, 1500) }))
    .slice(-12);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const messages = parseMessages(body.messages);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "پیامی برای پاسخ وجود ندارد." }, { status: 400 });
  }

  // پاسخ دانش‌محور همیشه محاسبه می‌شود تا محصولات مرتبط (کارت‌ها) و پیشنهاد قیمت آماده هم نمایش داده شوند
  const demo = demoAdvisorReply(messages);
  const ai = getAI();
  if (!ai) return NextResponse.json({ ...demo, mode: "demo" });

  try {
    const res = await withTimeout(
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        config: { systemInstruction: advisorSystemPrompt(), responseMimeType: "application/json" },
      }),
      15000,
    );
    const parsed = safeJson<Partial<AdvisorReply> & { quoteAction?: unknown }>(res.text);
    if (!parsed?.reply) throw new Error("EMPTY_REPLY");
    const quote = buildQuoteFromAction(parsed.quoteAction) ?? demo.quote;
    return NextResponse.json({
      reply: parsed.reply,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : demo.suggestions,
      products: demo.products,
      quote,
      mode: "ai",
    });
  } catch (err) {
    console.warn("[ai/advisor] fallback:", (err as Error).message);
    return NextResponse.json({ ...demo, mode: "demo" });
  }
}
