import { NextResponse } from "next/server";
import { getAI, IMAGE_MODEL, safeJson, TEXT_MODEL, withTimeout } from "@/lib/ai";
import { conceptFor, generateDemoDesigns, type DesignConcept, type GeneratedDesign } from "@/lib/demoDesign";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Body {
  prompt?: unknown;
  product?: unknown;
}

type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

const productSpecs: Record<string, { name: string; aspectRatio: AspectRatio; aspectLabel: string; framing: string }> = {
  tshirt: {
    name: "T-shirt chest print",
    aspectRatio: "3:4",
    aspectLabel: "۳:۴ عمودی",
    framing: "vertical 3:4 portrait chest emblem composition, centered with generous breathing room",
  },
  mug: {
    name: "ceramic mug wrap",
    aspectRatio: "16:9",
    aspectLabel: "۱۶:۹ افقی",
    framing: "wide 16:9 panoramic wraparound illustration designed to flow smoothly around a mug",
  },
  "magic-mug": {
    name: "heat-changing magic mug",
    aspectRatio: "16:9",
    aspectLabel: "۱۶:۹ افقی",
    framing: "wide 16:9 vibrant high-contrast wraparound illustration for a heat-reveal mug",
  },
  flag: {
    name: "tall feather beach flag",
    aspectRatio: "9:16",
    aspectLabel: "۹:۱۶ کشیده",
    framing: "tall 9:16 vertical stacked composition that reads clearly from top to bottom on a feather beach flag",
  },
  lanyard: {
    name: "lanyard strap pattern",
    aspectRatio: "16:9",
    aspectLabel: "۱۶:۹ نواری",
    framing: "wide 16:9 horizontal repeatable emblem/strip motif suitable for a narrow lanyard strap",
  },
  cap: {
    name: "baseball cap front panel",
    aspectRatio: "4:3",
    aspectLabel: "۴:۳ افقی",
    framing: "compact 4:3 horizontal patch/badge emblem optimized for a baseball cap front panel",
  },
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 400) : "";
  const product = typeof body.product === "string" && body.product in productSpecs ? body.product : "tshirt";
  const spec = productSpecs[product];
  if (prompt.length < 3) {
    return NextResponse.json({ error: "لطفاً ایده طرح را کمی کامل‌تر بنویسید." }, { status: 400 });
  }

  const demoConcept = conceptFor(prompt);
  const ai = getAI();

  if (!ai) {
    return NextResponse.json({
      mode: "demo",
      concept: demoConcept,
      designs: generateDemoDesigns(prompt),
      aspectRatio: spec.aspectRatio,
      aspectLabel: spec.aspectLabel,
    });
  }

  // حالت واقعی: ۱) تبدیل ایده فارسی به مفهوم طراحی و پرامپت تصویری انگلیسی ۲) تولید تصویر با نسبت ابعاد محصول
  let concept: DesignConcept = demoConcept;
  let imagePrompt = `${prompt}, print-ready flat vector illustration for ${spec.name}, ${spec.framing}, bold clean shapes, limited color palette, isolated on solid plain white background, no mockup, no photo`;
  try {
    const res = await withTimeout(
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: [{ role: "user", parts: [{ text: `ایده کاربر: «${prompt}»\nمحصول: ${spec.name}\nنسبت کادر: ${spec.aspectRatio} (${spec.framing})` }] }],
        config: {
          responseMimeType: "application/json",
          systemInstruction:
            'You are a senior print designer at Chapinik (Tehran). Return JSON: {"title": Persian short title, "description": Persian 1 sentence, "palette": ["#hex" x3], "method": Persian best print method for the product, "tips": [2 short Persian production tips], "imagePrompt": English prompt for an image model to create a print-ready flat vector-style design tailored to the requested product aspect ratio and framing (no mockup, no text unless user quoted text, solid plain white background)}.',
        },
      }),
      15000,
    );
    const parsed = safeJson<Partial<DesignConcept> & { imagePrompt?: string }>(res.text);
    if (parsed) {
      concept = {
        ...demoConcept,
        title: parsed.title || demoConcept.title,
        description: parsed.description || demoConcept.description,
        palette: Array.isArray(parsed.palette) && parsed.palette.length ? parsed.palette.slice(0, 4) : demoConcept.palette,
        method: parsed.method || demoConcept.method,
        tips: Array.isArray(parsed.tips) && parsed.tips.length ? parsed.tips.slice(0, 3) : demoConcept.tips,
      };
      if (parsed.imagePrompt) imagePrompt = parsed.imagePrompt;
    }
  } catch (err) {
    console.warn("[ai/design] concept fallback:", (err as Error).message);
  }

  try {
    const designs: GeneratedDesign[] = [];
    const useGeminiImage = IMAGE_MODEL.startsWith("gemini-");

    if (useGeminiImage) {
      const results = await Promise.allSettled(
        [0, 1].map((idx) =>
          withTimeout(
            ai.models.generateContent({
              model: IMAGE_MODEL,
              contents: {
                parts: [{ text: idx === 0 ? imagePrompt : `${imagePrompt}, alternate clean composition` }],
              },
              config: {
                imageConfig: { aspectRatio: spec.aspectRatio },
              },
            }),
            45000,
          ),
        ),
      );
      results.forEach((r, i) => {
        if (r.status !== "fulfilled") return;
        for (const part of r.value.candidates?.[0]?.content?.parts ?? []) {
          if (part.inlineData?.data) {
            designs.push({
              id: `ai-${Date.now()}-${i}`,
              title: `${concept.title} — نسخه ${i + 1}`,
              image: `data:${part.inlineData.mimeType ?? "image/png"};base64,${part.inlineData.data}`,
              format: "png",
            });
            break;
          }
        }
      });
    } else {
      const img = await withTimeout(
        ai.models.generateImages({
          model: IMAGE_MODEL,
          prompt: imagePrompt,
          config: { numberOfImages: 2, aspectRatio: spec.aspectRatio },
        }),
        45000,
      );
      (img.generatedImages ?? []).forEach((g, i) => {
        const bytes = g.image?.imageBytes;
        if (bytes) {
          designs.push({
            id: `ai-${Date.now()}-${i}`,
            title: `${concept.title} — نسخه ${i + 1}`,
            image: `data:${g.image?.mimeType ?? "image/png"};base64,${bytes}`,
            format: "png",
          });
        }
      });
    }

    if (designs.length === 0) throw new Error("NO_IMAGES");
    // یک نسخه برداری هم برای چاپ سیلک/گلدوزی اضافه می‌شود
    return NextResponse.json({
      mode: "ai",
      concept,
      designs: [...designs, ...generateDemoDesigns(prompt, 1)],
      aspectRatio: spec.aspectRatio,
      aspectLabel: spec.aspectLabel,
    });
  } catch (err) {
    console.warn("[ai/design] image fallback:", (err as Error).message);
    return NextResponse.json({
      mode: "demo",
      concept,
      designs: generateDemoDesigns(prompt),
      aspectRatio: spec.aspectRatio,
      aspectLabel: spec.aspectLabel,
      notice: "سرویس تصویر در دسترس نبود؛ طرح‌های برداری جایگزین تولید شدند.",
    });
  }
}
