"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { MockupKind } from "@/data/products";

const Viewer3D = dynamic(() => import("@/components/mockup3d/Viewer3D"), { ssr: false });

const BOTEH = "M0 40 C-26 40 -30 6 -10 -14 C4 -28 18 -40 14 -58 C34 -40 38 -6 26 18 C18 32 10 40 0 40 Z";
const BOTEH_IN = "M2 28 C-12 28 -14 8 -2 -4 C6 -12 12 -20 12 -30 C22 -18 22 2 16 14 C12 22 8 28 2 28 Z";

/** طرح پرس (بته‌جقه + نام) را با فونت لاله‌زار روی بوم شفاف می‌کشد */
async function pressDesign(kind: MockupKind, text: string, color: string): Promise<string> {
  const tall = kind === "flag";
  const W = tall ? 560 : 900;
  const H = tall ? 1800 : 900;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const family = getComputedStyle(document.body).getPropertyValue("--font-lalezar").trim() || "Tahoma";
  try {
    await document.fonts.load(`120px ${family}`);
  } catch {
    /* بدون فونت هم ادامه می‌دهیم */
  }
  const darkBase = ["#1b1d22", "#1e2a4a", "#14532d", "#c8102e"].includes(color.toLowerCase());
  const ink = kind === "magic-mug" ? "#0b1638" : kind === "cap" || darkBase ? "#eef3f9" : "#0b1638";
  const unit = tall ? W * 0.9 : W * 0.62;
  const cx = W / 2;
  const cy = tall ? H * 0.34 : H * 0.4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(unit / 120, unit / 120);
  ctx.fillStyle = "#00aeef";
  ctx.fill(new Path2D(BOTEH));
  ctx.strokeStyle = "#eef3f9";
  ctx.lineWidth = 2.5;
  ctx.stroke(new Path2D(BOTEH_IN));
  ctx.fillStyle = "#eef3f9";
  ctx.beginPath();
  ctx.arc(4, 14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const fs = Math.min(unit * 0.34, (W * 0.92) / Math.max(3, text.length * 0.55));
  ctx.font = `${fs}px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.fillStyle = ink;
  ctx.fillText(text, cx, cy + unit * 0.62);
  return c.toDataURL("image/png");
}

/** پرس زنده صفحه اصلی روی مدل سه‌بعدی واقعی */
export function PressBed3D({ kind, color, text, printed }: { kind: MockupKind; color: string; text: string; printed: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(() => {
      void pressDesign(kind, text, color).then((d) => {
        if (!cancelled) setSrc(d);
      });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [kind, text, color]);

  return (
    <Viewer3D
      key={kind}
      kind={kind}
      src={src}
      color={kind === "magic-mug" ? undefined : color}
      heat={kind === "magic-mug" ? printed : undefined}
      ink={kind === "magic-mug" ? undefined : printed}
      className="h-full w-full"
    />
  );
}
