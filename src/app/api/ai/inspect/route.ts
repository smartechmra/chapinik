import { NextResponse } from "next/server";
import { getAI, TEXT_MODEL, withTimeout } from "@/lib/ai";
import { analyzePrintFile, demoSummary, printTargets, type ImageMetrics, type InspectReport } from "@/lib/inspect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function num(v: unknown, min: number, max: number, fallback: number) {
  const n = typeof v === "number" && Number.isFinite(v) ? v : fallback;
  return Math.min(max, Math.max(min, n));
}

function parseMetrics(raw: unknown): ImageMetrics | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const width = num(r.width, 1, 100000, 0);
  const height = num(r.height, 1, 100000, 0);
  if (!width || !height) return null;
  return {
    fileName: typeof r.fileName === "string" ? r.fileName.slice(0, 120) : "design",
    mime: typeof r.mime === "string" ? r.mime.slice(0, 40) : "image/png",
    fileSizeKb: num(r.fileSizeKb, 0, 1e7, 0),
    width,
    height,
    isVector: r.isVector === true,
    transparentRatio: num(r.transparentRatio, 0, 1, 0),
    uniqueColors: num(r.uniqueColors, 0, 1e6, 0),
    dominantColors: Array.isArray(r.dominantColors) ? r.dominantColors.filter((c): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8) : [],
    avgLuminance: num(r.avgLuminance, 0, 1, 0.5),
    edgeContentRatio: num(r.edgeContentRatio, 0, 1, 0),
    photoLike: r.photoLike === true,
  };
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const metrics = parseMetrics(body.metrics);
  if (!metrics) return NextResponse.json({ error: "اطلاعات فایل ناقص است." }, { status: 400 });
  const target = printTargets.find((t) => t.id === body.targetId) ?? printTargets[0];
  const garment = body.garment === "dark" ? "dark" : "light";
  const qty = Math.round(num(body.qty, 1, 100000, 1));

  const analysis = analyzePrintFile({ metrics, targetId: target.id, garment, qty });
  let summary = demoSummary(analysis, target.name);
  let mode: InspectReport["mode"] = "demo";

  const ai = getAI();
  if (ai) {
    try {
      const res = await withTimeout(
        ai.models.generateContent({
          model: TEXT_MODEL,
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `محصول: ${target.name} (${target.widthCm}×${target.heightCm} سانتی‌متر)، پارچه/زمینه: ${garment === "dark" ? "تیره" : "روشن"}، تیراژ: ${qty}\nمتریک فایل: ${JSON.stringify(metrics)}\nنتیجه تحلیل فنی: ${JSON.stringify({ score: analysis.score, verdict: analysis.verdictLabel, dpi: analysis.effectiveDpi, checks: analysis.checks.map((c) => `${c.label}: ${c.value} (${c.severity})`), method: analysis.method.name })}`,
                },
              ],
            },
          ],
          config: {
            temperature: 0.4,
            systemInstruction:
              "تو بازرس ارشد پیش از چاپ (Pre-Flight) در چاپخانه چاپی نیک هستی. بر اساس داده‌ها، یک گزارش ۳ تا ۴ جمله‌ای به فارسی ساده و دوستانه برای مشتری غیرمتخصص بنویس: آیا فایل برای این ابعاد کافی است، چرا روش پیشنهادی بهترین است و مهم‌ترین اصلاح چیست. عدد و اصطلاح فنی را ساده توضیح بده. فقط متن ساده بدون Markdown.",
          },
        }),
        12000,
      );
      if (res.text?.trim()) {
        summary = res.text.trim();
        mode = "ai";
      }
    } catch (err) {
      console.warn("[ai/inspect] summary fallback:", (err as Error).message);
    }
  }

  const report: InspectReport = { ...analysis, summary, mode };
  return NextResponse.json(report);
}
