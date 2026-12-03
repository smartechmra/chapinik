import "server-only";
import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null | undefined;

/** کلاینت Gemini فقط در سمت سرور؛ اگر کلید تنظیم نشده باشد null برمی‌گرداند (حالت دمو) */
export function getAI(): GoogleGenAI | null {
  if (client !== undefined) return client;
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  client = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      })
    : null;
  return client;
}

export const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-4-hydrogen";
export const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || "imagen-4.0-generate-001";

/** اجرای یک Promise با سقف زمانی، تا UI هیچ‌وقت معطل نماند */
export async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("AI_TIMEOUT")), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function safeJson<T>(text: string | undefined): T | null {
  if (!text) return null;
  try {
    const cleaned = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}
