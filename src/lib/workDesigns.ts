import type { FrameKind } from "@/components/shop/DesignFrame";
import type { portfolio } from "@/data/company";
import { designDataUrl, getDesign } from "@/lib/readyDesigns";

type Item = (typeof portfolio)[number];

/** طرح نمونه هر کار: نشان متنی با رنگ‌های همان سفارش */
export function workDesign(p: Item): string {
  const [a, b] = p.colors;
  const svg = (body: string, w = 600, h = 600) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`)}`;
  switch (p.art) {
    case "tshirt":
      return svg(`<circle cx="300" cy="250" r="170" fill="${b}"/><path d="M220 250 L300 170 L380 250 L300 330 Z" fill="${a}"/><text x="300" y="540" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="120" fill="${b}">PBI</text>`);
    case "cap":
      return svg(`<rect x="40" y="170" width="520" height="260" rx="40" fill="none" stroke="${b}" stroke-width="18"/><text x="300" y="345" text-anchor="middle" font-family="Tahoma" font-weight="700" font-size="150" fill="${b}">افشار</text>`);
    case "flag":
      return svg(`<rect width="560" height="1800" fill="${b}"/><path d="M0 700 Q280 560 560 760 L560 1020 Q280 820 0 980 Z" fill="${a}"/><circle cx="280" cy="380" r="120" fill="${a}"/><text x="280" y="1350" text-anchor="middle" font-family="Tahoma" font-weight="700" font-size="110" fill="${a}">نمایشگاه</text>`, 560, 1800);
    case "tie":
      return svg(`<rect width="600" height="600" fill="${a}"/>${Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<circle cx="${50 + c * 100 + (r % 2) * 50}" cy="${50 + r * 100}" r="14" fill="${b}"/>`).join("")).join("")}`);
    case "lanyard":
      return svg(`<rect width="600" height="160" fill="${a}"/><text x="300" y="112" text-anchor="middle" font-family="Tahoma" font-weight="700" font-size="84" fill="${b}">همایش</text>`, 600, 160);
    default: {
      const d = getDesign("N-1201");
      return d ? designDataUrl(d) : svg("");
    }
  }
}

export const workFrame: Record<Item["art"], FrameKind> = { tshirt: "tshirt", cap: "cap", flag: "flag", tie: "swatch", mug: "mug", lanyard: "lanyard" };
