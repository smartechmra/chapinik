import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { getAI, safeJson, TEXT_MODEL, withTimeout } from "@/lib/ai";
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

function parsePreview(raw: unknown): { mimeType: string; data: string } | null {
  if (typeof raw !== "string" || raw.length > 1_400_000) return null;
  const match = raw.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

interface VisionInspectJson {
  summary?: string;
  visionFindings?: string[];
  extraFixes?: string[];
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
  const preview = parsePreview(body.previewDataUrl);

  const analysis = analyzePrintFile({ metrics, targetId: target.id, garment, qty });
  let summary = demoSummary(analysis, target.name);
  let mode: InspectReport["mode"] = "demo";
  let visionAnalyzed = false;
  let visionFindings: string[] = [];
  const mergedFixes = [...analysis.fixes];

  const ai = getAI();
  if (ai) {
    try {
      const promptText = `محصول: ${target.name} (${target.widthCm}×${target.heightCm} سانتی‌متر)، پارچه/زمینه: ${garment === "dark" ? "تیره" : "روشن"}، تیراژ: ${qty}
متریک فایل: ${JSON.stringify(metrics)}
نتیجه تحلیل فنی: ${JSON.stringify({ score: analysis.score, verdict: analysis.verdictLabel, dpi: analysis.effectiveDpi, checks: analysis.checks.map((c) => `${c.label}: ${c.value} (${c.severity})`), method: analysis.method.name })}
${preview ? "تصویر پیش‌نمایش فایل پیوست شده است؛ علاوه بر اعداد فنی، خود تصویر را برای خطوط خیلی نازک (زیر ۱ میلی‌متر در سیلک و گلدوزی)، متن ریز یا چسبیده به لبه برش، کنتراست واقعی، واترمارک یا کادر سفید اضافی بررسی بصری کن." : ""}`;

      const parts = preview
        ? [{ inlineData: { mimeType: preview.mimeType, data: preview.data } }, { text: promptText }]
        : [{ text: promptText }];

      const res = await withTimeout(
        ai.models.generateContent({
          model: TEXT_MODEL,
          contents: { parts },
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: {
                  type: Type.STRING,
                  description: "گزارش ۳ تا ۴ جمله‌ای به فارسی ساده و دوستانه برای مشتری بدون Markdown.",
                },
                visionFindings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "حداکثر ۳ نکته دقیق که با دیدن تصویر متوجه شدی (مثل ضخامت خطوط، خوانایی متن، کادر سفید، کنتراست یا چیدمان نزدیک لبه). اگر تصویری نبود آرایه خالی برگردان.",
                },
                extraFixes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "حداکثر ۲ پیشنهاد اصلاح عملی اضافه بر چک‌لیست فنی (در صورت نیاز).",
                },
              },
              required: ["summary", "visionFindings", "extraFixes"],
            },
            systemInstruction:
              "تو بازرس ارشد پیش از چاپ (Pre-Flight) در چاپخانه چاپی نیک هستی. بر اساس متریک‌ها و تصویر پیوست‌شده (در صورت وجود)، بررسی دقیق و کاربردی به فارسی ساده بنویس. از حدس زدن چیزهایی که در تصویر نیست پرهیز کن و فقط خروجی JSON برگردان.",
          },
        }),
        18000,
      );

      const parsed = safeJson<VisionInspectJson>(res.text);
      if (parsed?.summary?.trim()) {
        summary = parsed.summary.trim();
        mode = "ai";
        if (preview) {
          visionAnalyzed = true;
          visionFindings = Array.isArray(parsed.visionFindings)
            ? parsed.visionFindings.filter((v): v is string => typeof v === "string" && v.trim().length > 2).slice(0, 4)
            : [];
        }
        if (Array.isArray(parsed.extraFixes)) {
          const extras = parsed.extraFixes.filter((f): f is string => typeof f === "string" && f.trim().length > 3).slice(0, 2);
          if (extras.length > 0) {
            if (mergedFixes.length === 1 && mergedFixes[0].includes("بدون نیاز به اصلاح")) {
              mergedFixes.length = 0;
            }
            for (const ex of extras) {
              if (!mergedFixes.includes(ex)) mergedFixes.push(ex);
            }
          }
        }
      }
    } catch (err) {
      console.warn("[ai/inspect] summary fallback:", (err as Error).message);
    }
  }

  const report: InspectReport = {
    ...analysis,
    fixes: mergedFixes,
    summary,
    mode,
    visionAnalyzed,
    visionFindings: visionFindings.length ? visionFindings : undefined,
  };
  return NextResponse.json(report);
}
