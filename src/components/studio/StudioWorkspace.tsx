"use client";

import { useEffect, useState } from "react";
import { Bot, FileSearch, Wand2 } from "lucide-react";
import { cn } from "@/lib/format";
import { AiPromptGenerator } from "./AiPromptGenerator";
import { MockupCanvas, type IncomingDesign } from "./MockupCanvas";
import { PrintFileInspector } from "./PrintFileInspector";
import { AdvisorChat } from "./AdvisorChat";
import { SmartQuoteCalculator } from "@/components/pricing/SmartQuoteCalculator";

type Tool = "design" | "inspector" | "advisor";

const tools: Array<{ id: Tool; title: string; sub: string; icon: typeof Wand2 }> = [
  { id: "design", title: "طراح هوشمند و موکاپ زنده", sub: "Text-to-Design + بوم تعاملی", icon: Wand2 },
  { id: "inspector", title: "بازرس کیفیت فایل چاپ", sub: "DPI، Bleed و روش چاپ", icon: FileSearch },
  { id: "advisor", title: "مشاور چاپ و قیمت لحظه‌ای", sub: "چت‌بات + ماشین‌حساب پلکانی", icon: Bot },
];

export function StudioWorkspace() {
  const [tool, setTool] = useState<Tool>("design");
  const [incoming, setIncoming] = useState<IncomingDesign | null>(null);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tool");
    if (t === "inspector" || t === "advisor" || t === "design") setTool(t);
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
            onUse={(d) => {
              setIncoming({ image: d.image, title: d.title, nonce: Date.now() });
              document.getElementById("mockup")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
          <div id="mockup" className="scroll-mt-24">
            <MockupCanvas incoming={incoming} />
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
