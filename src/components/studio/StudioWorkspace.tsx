"use client";

import { useEffect, useState } from "react";
import { Bot, FileSearch, Wand2 } from "lucide-react";
import type { MockupKind } from "@/data/products";
import { designDataUrl, getDesign } from "@/lib/readyDesigns";
import { cn } from "@/lib/format";
import { AiPromptGenerator } from "./AiPromptGenerator";
import { MockupCanvas, type IncomingDesign, type MockupPreset } from "./MockupCanvas";
import { PrintFileInspector } from "./PrintFileInspector";
import { AdvisorChat } from "./AdvisorChat";
import { SmartQuoteCalculator } from "@/components/pricing/SmartQuoteCalculator";
import { shapes } from "./productShapes";

type Tool = "design" | "inspector" | "advisor";

const tools: Array<{ id: Tool; title: string; sub: string; icon: typeof Wand2 }> = [
  { id: "design", title: "طراح هوشمند و موکاپ زنده", sub: "از ایده تا طرح، روی بوم تعاملی", icon: Wand2 },
  { id: "inspector", title: "بازرس کیفیت فایل چاپ", sub: "وضوح (DPI)، حاشیه برش و بررسی بصری", icon: FileSearch },
  { id: "advisor", title: "نیک و قیمت لحظه‌ای", sub: "گفت‌وگو با نیک و ماشین‌حساب پلکانی", icon: Bot },
];

export function StudioWorkspace() {
  const [tool, setTool] = useState<Tool>("design");
  const [selectedKind, setSelectedKind] = useState<MockupKind>("tshirt");
  const [preset, setPreset] = useState<MockupPreset | null>(null);
  const [incoming, setIncoming] = useState<IncomingDesign | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tool");
    if (t === "inspector" || t === "advisor" || t === "design") setTool(t);

    const rawProduct = params.get("product");
    const validKind = rawProduct && rawProduct in shapes ? (rawProduct as MockupKind) : undefined;
    const rawColor = params.get("color");
    const validColor = rawColor && /^#[0-9a-f]{6}$/i.test(rawColor) ? rawColor : undefined;
    const rawText = params.get("text")?.trim().slice(0, 40);

    const rawDesign = params.get("design");
    const ready = rawDesign ? getDesign(rawDesign) : undefined;
    if (ready) {
      const kind = validKind ?? "mug";
      setSelectedKind(kind);
      setIncoming({ image: designDataUrl(ready), title: `${ready.title} (${ready.code})`, product: kind, format: "svg", nonce: Date.now() });
      window.setTimeout(() => document.getElementById("mockup")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }

    if (validKind || validColor || rawText) {
      if (validKind) setSelectedKind(validKind);
      setPreset({
        kind: validKind,
        color: validColor,
        text: rawText || undefined,
        nonce: Date.now(),
      });
    }
  }, []);

  const choose = (t: Tool) => {
    setTool(t);
    const url = new URL(window.location.href);
    url.searchParams.set("tool", t);
    window.history.replaceState(null, "", url);
  };

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-3" role="tablist" aria-label="ابزارهای استودیو">
        {tools.map(({ id, title, sub, icon: Icon }, i) => (
          <button
            key={id}
            role="tab"
            aria-selected={tool === id}
            onClick={() => choose(id)}
            className={cn(
              "group flex items-center gap-3 rounded-2xl border p-4 text-right transition",
              tool === id ? "navy-stage shadow-lift" : "glass hover:bg-white/75",
            )}
          >
            <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", tool === id ? "bg-white/10 text-sun-400" : "bg-ink-50 text-ink-600")}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className={cn("block text-[10px] font-bold", tool === id ? "text-ink-400" : "text-ink-400")}>ابزار {["۱", "۲", "۳"][i]}</span>
              <span className="block text-sm font-bold">{title}</span>
              <span className={cn("block text-[11px]", tool === id ? "text-ink-300" : "text-ink-500")}>{sub}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {/* ابزار طراحی همیشه mount می‌ماند تا لایه‌های بوم از دست نروند */}
        <div className={cn("space-y-6", tool !== "design" && "hidden")}>
          <AiPromptGenerator
            product={selectedKind}
            onProductChange={setSelectedKind}
            onUse={(d) => {
              if (d.product) setSelectedKind(d.product);
              setIncoming({ image: d.image, title: d.title, product: d.product, format: d.format, nonce: Date.now() });
              document.getElementById("mockup")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
          <div id="mockup" className="scroll-mt-24">
            <MockupCanvas incoming={incoming} preset={preset} kind={selectedKind} onKindChange={setSelectedKind} />
          </div>
        </div>
        {tool === "inspector" && <PrintFileInspector />}
        {tool === "advisor" && (
          <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
            <div className="card overflow-hidden">
              <AdvisorChat />
            </div>
            <SmartQuoteCalculator />
          </div>
        )}
      </div>
    </div>
  );
}
