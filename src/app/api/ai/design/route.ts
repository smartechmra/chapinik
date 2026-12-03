import { NextResponse } from "next/server";
import { getAI, IMAGE_MODEL, safeJson, TEXT_MODEL, withTimeout } from "@/lib/ai";
import { conceptFor, generateDemoDesigns, type DesignConcept, type GeneratedDesign } from "@/lib/demoDesign";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Body {
  prompt?: unknown;
  product?: unknown;
}

const productNames: Record<string, string> = {
  tshirt: "T-shirt chest print",
  mug: "ceramic mug wrap",
  "magic-mug": "heat-changing magic mug",
  flag: "tall feather beach flag",
  lanyard: "lanyard strap pattern",
  cap: "baseball cap front panel",
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 400) : "";
  const product = typeof body.product === "string" && body.product in productNames ? body.product : "tshirt";
  if (prompt.length < 3) {
    return NextResponse.json({ error: "لطفاً ایده طرح را کمی کامل‌تر بنویسید." }, { status: 400 });
  }

  const demoConcept = conceptFor(prompt);
  const ai = getAI();

  if (!ai) {
    return NextResponse.json({ mode: "demo", concept: demoConcept, designs: generateDemoDesigns(prompt) });
  }

  // حالت واقعی: ۱) تبدیل ایده فارسی به مفهوم طراحی و پرامپت تصویری انگلیسی ۲) تولید تصویر
  let concept: DesignConcept = demoConcept;
  let imagePrompt = `${prompt}, print-ready flat vector illustration for ${productNames[product]}, centered emblem, bold clean shapes, limited color palette, isolated on plain white background, no mockup, no photo`;
  try {
    const res = await withTimeout(
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: [{ role: "user", parts: [{ text: `ایده کاربر: «${prompt}»\nمحصول: ${productNames[product]}` }] }],
        config: {
          temperature: 0.8,
          responseMimeType: "application/json",
          systemInstruction:
            'You are a senior print designer at Chapinik (Tehran). Return JSON: {"title": Persian short title, "description": Persian 1 sentence, "palette": ["#hex" x3], "method": Persian best print method for the product, "tips": [2 short Persian production tips], "imagePrompt": English prompt for an image model to create a print-ready flat vector-style design (no mockup, no text unless user quoted text, plain white background)}.',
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
    const img = await withTimeout(
      ai.models.generateImages({ model: IMAGE_MODEL, prompt: imagePrompt, config: { numberOfImages: 2, aspectRatio: "1:1" } }),
      45000,
    );
    const designs: GeneratedDesign[] = [];
    (img.generatedImages ?? []).forEach((g, i) => {
      const bytes = g.image?.imageBytes;
      if (bytes) designs.push({ id: `ai-${Date.now()}-${i}`, title: `${concept.title} — نسخه ${i + 1}`, image: `data:${g.image?.mimeType ?? "image/png"};base64,${bytes}`, format: "png" });
    });
    if (designs.length === 0) throw new Error("NO_IMAGES");
    // یک نسخه برداری هم برای چاپ سیلک/گلدوزی اضافه می‌شود
    return NextResponse.json({ mode: "ai", concept, designs: [...designs, ...generateDemoDesigns(prompt, 1)] });
  } catch (err) {
    console.warn("[ai/design] image fallback:", (err as Error).message);
    return NextResponse.json({ mode: "demo", concept, designs: generateDemoDesigns(prompt), notice: "سرویس تصویر در دسترس نبود؛ طرح‌های برداری جایگزین تولید شد." });
  }
}
