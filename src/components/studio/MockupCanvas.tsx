"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  ArrowDownToLine,
  Blend,
  Bold,
  Copy,
  Eraser,
  Flame,
  ImagePlus,
  Layers,
  Loader2,
  Minus,
  Plus,
  Redo2,
  Repeat,
  RotateCw,
  ShoppingBag,
  Snowflake,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import { getProduct, mockupProductMap, printMethods, type MockupKind, type PrintMethodId } from "@/data/products";
import { calculateQuote } from "@/lib/pricing";
import { cn, faNum, toEnDigits, toman, uid } from "@/lib/format";
import { useQuoteStore } from "@/store/useQuoteStore";
import { isDark, shapes } from "./productShapes";
import dynamic from "next/dynamic";

const Viewer3D = dynamic(() => import("@/components/mockup3d/Viewer3D"), { ssr: false });

export interface IncomingDesign {
  image: string;
  title: string;
  product?: MockupKind;
  format?: "svg" | "png";
  nonce: number;
}

export interface MockupPreset {
  kind?: MockupKind;
  color?: string;
  text?: string;
  nonce: number;
}

type ImageLayer = {
  id: string;
  type: "image";
  src: string;
  originalSrc: string;
  knockout: boolean;
  knockoutTolerance: number;
  blend: "normal" | "multiply";
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
};

type TextLayer = {
  id: string;
  type: "text";
  text: string;
  font: string;
  color: string;
  size: number;
  bold: boolean;
  x: number;
  y: number;
  rot: number;
};

type Layer = ImageLayer | TextLayer;

const fonts = [
  { id: "vazir", name: "وزیرمتن", css: "var(--font-vazirmatn), Tahoma, sans-serif" },
  { id: "lalezar", name: "لاله‌زار", css: "var(--font-lalezar), Tahoma, sans-serif" },
  { id: "naskh", name: "نسخ", css: "var(--font-naskh), serif" },
  { id: "nastaliq", name: "نستعلیق", css: "var(--font-nastaliq), serif" },
];

const kinds: MockupKind[] = ["tshirt", "mug", "magic-mug", "flag", "lanyard", "cap"];
const MAX_HISTORY = 30;

function textBox(l: TextLayer) {
  return { w: Math.max(24, l.text.length * l.size * 0.56), h: l.size * 1.45 };
}

function layerBox(l: Layer) {
  return l.type === "image" ? { w: l.w, h: l.h } : textBox(l);
}

/**
 * حذف هوشمند پس‌زمینه یکدست (سفید یا رنگ لبه‌ها) با الگوریتم Flood-Fill از لبه‌ها
 * تا بخش‌های سفید داخل طرح (مانند متن یا جزئیات داخلی) دست‌نخورده باقی بمانند.
 */
async function knockoutBackground(src: string, tolerance = 46): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("LOAD_FAILED"));
    i.src = src;
  });
  const natW = img.naturalWidth || 800;
  const natH = img.naturalHeight || 800;
  const scale = Math.min(1, 1200 / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return src;
  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // نمونه‌برداری از چهار گوشه تصویر برای تشخیص رنگ پس‌زمینه
  const cornerCoords = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
  ];
  let bgR = 255;
  let bgG = 255;
  let bgB = 255;
  let count = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const [cx, cy] of cornerCoords) {
    const idx = (cy * w + cx) * 4;
    if (data[idx + 3] > 200) {
      sumR += data[idx];
      sumG += data[idx + 1];
      sumB += data[idx + 2];
      count++;
    }
  }
  if (count >= 2) {
    bgR = Math.round(sumR / count);
    bgG = Math.round(sumG / count);
    bgB = Math.round(sumB / count);
  }

  const total = w * h;
  const visited = new Uint8Array(total);
  const cleared = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const colorDist = (idx4: number) => {
    const dr = data[idx4] - bgR;
    const dg = data[idx4 + 1] - bgG;
    const db = data[idx4 + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const hardThresh = tolerance * 1.45;
  const softThresh = hardThresh + 34;

  const trySeed = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    const i4 = p * 4;
    if (data[i4 + 3] < 20 || colorDist(i4) <= hardThresh) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const i4 = p * 4;
    data[i4 + 3] = 0;
    cleared[p] = 1;

    const x = p % w;
    const y = (p - x) / w;

    const neighbors = [
      x > 0 ? p - 1 : -1,
      x < w - 1 ? p + 1 : -1,
      y > 0 ? p - w : -1,
      y < h - 1 ? p + w : -1,
    ];
    for (const np of neighbors) {
      if (np < 0 || visited[np]) continue;
      const ni4 = np * 4;
      if (data[ni4 + 3] < 20 || colorDist(ni4) <= hardThresh) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // نرم‌کردن هاله لبه روی پیکسل‌های مجاور ناحیه حذف‌شده
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (cleared[p]) continue;
      if (!cleared[p - 1] && !cleared[p + 1] && !cleared[p - w] && !cleared[p + w]) continue;
      const i4 = p * 4;
      const dist = colorDist(i4);
      if (dist < softThresh) {
        const factor = Math.max(0, Math.min(1, (dist - hardThresh) / (softThresh - hardThresh)));
        data[i4 + 3] = Math.round(data[i4 + 3] * factor);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

type DragState = {
  mode: "move" | "scale" | "rotate";
  id: string;
  start: { x: number; y: number };
  orig: Layer;
  snapshot: Layer[];
  moved: boolean;
};

export function MockupCanvas({
  incoming,
  preset,
  kind: controlledKind,
  onKindChange,
}: {
  incoming?: IncomingDesign | null;
  preset?: MockupPreset | null;
  kind?: MockupKind;
  onKindChange?: (kind: MockupKind) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const drag = useRef<DragState | null>(null);
  const heatAnim = useRef<number | undefined>(undefined);
  const [localKind, setLocalKind] = useState<MockupKind>("tshirt");
  const kind = controlledKind ?? localKind;
  const setKind = useCallback(
    (next: MockupKind) => {
      setLocalKind(next);
      onKindChange?.(next);
    },
    [onKindChange],
  );

  const [colors, setColors] = useState<Record<MockupKind, string>>(() =>
    Object.fromEntries(kinds.map((k) => [k, shapes[k].defaultColor])) as Record<MockupKind, string>,
  );
  const [layers, setLayers] = useState<Layer[]>([]);
  const [past, setPast] = useState<Layer[][]>([]);
  const [future, setFuture] = useState<Layer[][]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [heat, setHeat] = useState(1);
  const [repeat, setRepeat] = useState(true);
  const [qty, setQty] = useState(50);
  const [rush, setRush] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [knockingOut, setKnockingOut] = useState(false);
  const [view3d, setView3d] = useState(false);
  const [design3d, setDesign3d] = useState<string | null>(null);
  const [pip, setPip] = useState<string | null>(null);

  const shape = shapes[kind];
  const color = colors[kind];
  const sel = layers.find((l) => l.id === selected) ?? null;
  const svgUid = "mk";

  const pushHistory = useCallback((snapshot: Layer[]) => {
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), snapshot]);
    setFuture([]);
  }, []);

  const commitLayers = useCallback(
    (updater: (prev: Layer[]) => Layer[]) => {
      setLayers((prev) => {
        const next = updater(prev);
        if (next !== prev) pushHistory(prev);
        return next;
      });
    },
    [pushHistory],
  );

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setLayers((curr) => {
        setFuture((f) => [curr, ...f.slice(0, MAX_HISTORY - 1)]);
        return previous;
      });
      setSelected(null);
      return p.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setLayers((curr) => {
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), curr]);
        return next;
      });
      setSelected(null);
      return f.slice(1);
    });
  }, []);

  // میان‌برهای صفحه‌کلید برای بازگشت و جلو رفتن (Ctrl/Cmd + Z)
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [undo, redo]);

  // تنظیم حالت ماگ جادویی: پیش‌فرض سرد
  useEffect(() => {
    window.cancelAnimationFrame(heatAnim.current ?? 0);
    setHeat(kind === "magic-mug" ? 0 : 1);
  }, [kind]);

  // اعمال تنظیمات منتقل‌شده از پرس زنده صفحه اصلی
  useEffect(() => {
    if (!preset) return;
    const targetKind = preset.kind ?? kind;
    if (preset.kind) setKind(preset.kind);
    const targetColor = preset.color ?? colors[targetKind];
    if (preset.color) {
      setColors((cs) => ({ ...cs, [targetKind]: preset.color! }));
    }
    if (preset.text) {
      const a = shapes[targetKind].area;
      const layer: TextLayer = {
        id: uid("txt"),
        type: "text",
        text: preset.text,
        font: "lalezar",
        color: targetKind === "magic-mug" ? "#0b1638" : isDark(targetColor) ? "#ffffff" : "#0b1638",
        size: targetKind === "lanyard" ? 22 : 30,
        bold: false,
        x: a.x + a.w / 2,
        y: a.y + a.h / 2,
        rot: 0,
      };
      setLayers((prev) => (prev.length === 0 ? [layer] : prev));
      setSelected(layer.id);
      setNotice("تنظیمات پرس صفحه اصلی روی بوم بارگذاری شد.");
    }
    // فقط هنگام رسیدن preset جدید
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset?.nonce]);

  const addImageLayer = useCallback(
    async (src: string, name: string, opts?: { targetKind?: MockupKind; autoKnockout?: boolean }) => {
      const activeKind = opts?.targetKind ?? kind;
      const activeColor = colors[activeKind];
      const shouldKnockout = Boolean(opts?.autoKnockout && !src.startsWith("data:image/svg+xml"));

      let finalSrc = src;
      if (shouldKnockout) {
        setKnockingOut(true);
        try {
          finalSrc = await knockoutBackground(src, 46);
        } catch {
          finalSrc = src;
        } finally {
          setKnockingOut(false);
        }
      }

      const img = new Image();
      img.onload = () => {
        const a = shapes[activeKind].area;
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight) || 1;
        let w = a.w * 0.84;
        let h = w / aspect;
        if (h > a.h * 0.84) {
          h = a.h * 0.84;
          w = h * aspect;
        }
        if (activeKind === "lanyard") {
          h = a.h * 0.82;
          w = h * aspect;
        }
        const layer: ImageLayer = {
          id: uid("img"),
          type: "image",
          src: finalSrc,
          originalSrc: src,
          knockout: shouldKnockout,
          knockoutTolerance: 46,
          blend: !shouldKnockout && !isDark(activeColor) && !src.startsWith("data:image/svg+xml") ? "multiply" : "normal",
          name,
          x: a.x + a.w / 2,
          y: a.y + a.h / 2,
          w,
          h,
          rot: 0,
        };
        commitLayers((ls) => [...ls, layer]);
        setSelected(layer.id);
        if (shouldKnockout) {
          setNotice("پس‌زمینه سفید طرح به‌طور خودکار برای پارچه تیره حذف شد.");
        }
      };
      img.onerror = () => setUploadError("فایل تصویر قابل خواندن نیست.");
      img.src = finalSrc;
    },
    [kind, colors, commitLayers],
  );

  // دریافت طرح از تولیدکننده AI
  useEffect(() => {
    if (!incoming) return;
    const targetKind = incoming.product ?? kind;
    const targetColor = colors[targetKind];
    const autoKnockout = incoming.format === "png" && isDark(targetColor);
    void addImageLayer(incoming.image, incoming.title, { targetKind, autoKnockout });
    // فقط هنگام رسیدن طرح جدید
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming?.nonce]);

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const startDrag = (e: React.PointerEvent, id: string, mode: DragState["mode"]) => {
    e.stopPropagation();
    e.preventDefault();
    const layer = layers.find((l) => l.id === id);
    if (!layer) return;
    setSelected(id);
    drag.current = { mode, id, start: toSvg(e), orig: layer, snapshot: layers, moved: false };
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    d.moved = true;
    const p = toSvg(e);
    const o = d.orig;
    setLayers((ls) =>
      ls.map((l) => {
        if (l.id !== d.id) return l;
        if (d.mode === "move") {
          return { ...l, x: Math.round(o.x + p.x - d.start.x), y: Math.round(o.y + p.y - d.start.y) };
        }
        if (d.mode === "rotate") {
          const ang = (Math.atan2(p.y - o.y, p.x - o.x) * 180) / Math.PI + 90;
          const snapped = Math.abs(ang % 45) < 4 ? Math.round(ang / 45) * 45 : ang;
          return { ...l, rot: Math.round(snapped) };
        }
        const d0 = Math.hypot(d.start.x - o.x, d.start.y - o.y) || 1;
        const ratio = Math.max(0.1, Math.min(6, Math.hypot(p.x - o.x, p.y - o.y) / d0));
        if (o.type === "image" && l.type === "image") return { ...l, w: Math.max(12, o.w * ratio), h: Math.max(12, o.h * ratio) };
        if (o.type === "text" && l.type === "text") return { ...l, size: Math.round(Math.max(8, Math.min(140, o.size * ratio))) };
        return l;
      }),
    );
  };

  const endDrag = (e: React.PointerEvent) => {
    if (drag.current) {
      if (drag.current.moved) pushHistory(drag.current.snapshot);
      svgRef.current?.releasePointerCapture(e.pointerId);
    }
    drag.current = null;
  };

  const update = (id: string, patch: Partial<Layer>, recordHistory = false) => {
    const apply = (ls: Layer[]) => ls.map((l) => (l.id === id ? ({ ...l, ...patch } as Layer) : l));
    if (recordHistory) commitLayers(apply);
    else setLayers(apply);
  };

  const remove = (id: string) => {
    commitLayers((ls) => ls.filter((l) => l.id !== id));
    setSelected(null);
  };

  const duplicate = (id: string) => {
    const l = layers.find((x) => x.id === id);
    if (!l) return;
    const copy = { ...l, id: uid(l.type), x: l.x + 14, y: l.y + 14 } as Layer;
    commitLayers((ls) => [...ls, copy]);
    setSelected(copy.id);
  };

  const move = (id: string, dir: 1 | -1) =>
    commitLayers((ls) => {
      const i = ls.findIndex((l) => l.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= ls.length) return ls;
      const next = [...ls];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const center = (id: string) => update(id, { x: shape.area.x + shape.area.w / 2, y: shape.area.y + shape.area.h / 2 }, true);

  const toggleKnockout = async (layer: ImageLayer, enabled: boolean, tolerance = layer.knockoutTolerance) => {
    if (!enabled) {
      update(layer.id, { src: layer.originalSrc, knockout: false, knockoutTolerance: tolerance }, true);
      return;
    }
    setKnockingOut(true);
    try {
      const processed = await knockoutBackground(layer.originalSrc, tolerance);
      update(layer.id, { src: processed, knockout: true, knockoutTolerance: tolerance, blend: "normal" }, true);
    } catch {
      setUploadError("حذف پس‌زمینه برای این تصویر انجام نشد.");
    } finally {
      setKnockingOut(false);
    }
  };

  const addText = () => {
    const a = shape.area;
    const layer: TextLayer = {
      id: uid("txt"),
      type: "text",
      text: "چاپی نیک",
      font: "lalezar",
      color: kind === "magic-mug" ? "#0b1638" : isDark(color) ? "#ffffff" : "#0e1118",
      size: kind === "lanyard" ? 22 : 30,
      bold: false,
      x: a.x + a.w / 2,
      y: a.y + a.h / 2,
      rot: 0,
    };
    commitLayers((ls) => [...ls, layer]);
    setSelected(layer.id);
  };

  const onFile = (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) return setUploadError("فقط فایل‌های PNG، JPG، WEBP و SVG پشتیبانی می‌شوند.");
    if (file.size > 10 * 1024 * 1024) return setUploadError("حجم فایل باید کمتر از ۱۰ مگابایت باشد.");
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && void addImageLayer(reader.result, file.name);
    reader.readAsDataURL(file);
  };

  const animateHeat = (target: 0 | 1) => {
    window.cancelAnimationFrame(heatAnim.current ?? 0);
    const from = heat;
    const start = performance.now();
    const dur = target === 1 ? 2600 : 1800;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setHeat(from + (target - from) * eased);
      if (k < 1) heatAnim.current = window.requestAnimationFrame(tick);
    };
    heatAnim.current = window.requestAnimationFrame(tick);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!sel) return;
    const step = e.shiftKey ? 10 : 2;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (map[e.key]) {
      e.preventDefault();
      update(sel.id, { x: sel.x + map[e.key][0], y: sel.y + map[e.key][1] }, true);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove(sel.id);
    }
  };

  /** خروجی PNG از موکاپ (بدون دستگیره‌ها) */
  const exportImage = useCallback(async (size = 360, type: "image/png" | "image/jpeg" = "image/jpeg"): Promise<string | null> => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll("[data-ui]").forEach((n) => n.remove());
    clone.setAttribute("width", String(size));
    clone.setAttribute("height", String(size));
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const xml = new XMLSerializer().serializeToString(clone);
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.fillStyle = "#f2f3f6";
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        try {
          resolve(c.toDataURL(type, 0.86));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }, []);

  /** فقط لایه‌های طرح در ناحیه چاپ (بدون بدنه محصول) برای نمای سه‌بعدی */
  const exportDesign = useCallback(async (): Promise<string | null> => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll("[data-ui],[data-product]").forEach((n) => n.remove());
    clone.querySelectorAll("[opacity]").forEach((n) => n.removeAttribute("opacity"));
    const a = shape.area;
    const scale = 6;
    clone.setAttribute("viewBox", `${a.x} ${a.y} ${a.w} ${a.h}`);
    clone.setAttribute("width", String(a.w * scale));
    clone.setAttribute("height", String(a.h * scale));
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const xml = new XMLSerializer().serializeToString(clone);
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = a.w * scale;
        c.height = a.h * scale;
        const ctx = c.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        try {
          resolve(c.toDataURL("image/png"));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }, [shape.area]);

  // با تغییر محصول، رنگ یا لایه‌ها، طرح برای نمای واقعی دوباره گرفته می‌شود
  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(() => {
      void exportDesign().then((d) => {
        if (!cancelled) setDesign3d(d);
      });
    }, view3d ? 120 : 450);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [view3d, layers, kind, color, exportDesign]);

  // پیش‌نمایش زنده واقعی (عکس سه‌بعدی کوچک) کنار بوم طراحی
  useEffect(() => {
    if (view3d) return;
    let cancelled = false;
    import("@/lib/mockup3d/snapshot")
      .then(({ mockupSnapshot }) => mockupSnapshot(kind, design3d, { color: kind === "mug" ? undefined : color }, 420))
      .then((u) => {
        if (!cancelled) setPip(u);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [design3d, kind, color, view3d]);

  /** عکس واقعی سه‌بعدی از طرح فعلی؛ اگر WebGL نبود، خروجی دوبعدی */
  const realShot = useCallback(
    async (size: number): Promise<string | null> => {
      try {
        const d = await exportDesign();
        const { mockupSnapshot } = await import("@/lib/mockup3d/snapshot");
        return await mockupSnapshot(kind, d, { color: kind === "mug" ? undefined : color }, size);
      } catch {
        return null;
      }
    },
    [exportDesign, kind, color],
  );

  const download = async () => {
    const data = (await realShot(1440)) ?? (await exportImage(1200, "image/png"));
    if (!data) return;
    const a = document.createElement("a");
    a.href = data;
    a.download = `chapinik-mockup-${kind}.${data.startsWith("data:image/webp") ? "webp" : "png"}`;
    a.click();
  };

  // محاسبه قیمت سفارش طرح
  const product = getProduct(mockupProductMap[kind]);
  const hasImage = layers.some((l) => l.type === "image");
  const method: PrintMethodId = useMemo(() => {
    if (!product) return "sublimation";
    if (kind === "tshirt") return qty >= 500 && product.methods.includes("silk") ? "silk" : "dtf";
    if (kind === "cap") return hasImage ? "dtf" : "embroidery";
    if (kind === "lanyard" && qty >= 500) return "silk";
    return product.methods[0];
  }, [product, kind, qty, hasImage]);
  const quote = product ? calculateQuote({ product, materialId: product.materials[0].id, methodId: method, qty, rush }) : null;

  const addItem = useQuoteStore((s) => s.addItem);
  const setDrawer = useQuoteStore((s) => s.setDrawer);

  const order = async () => {
    if (!product || !quote) return;
    if (layers.length === 0) {
      setNotice("ابتدا یک طرح یا متن روی محصول قرار دهید.");
      return;
    }
    const preview = (await realShot(360)) ?? (await exportImage(300)) ?? undefined;
    const colorName = shape.colors.find((c) => c.hex === color)?.name ?? color;
    const cmPerUnit = shape.areaCm / shape.area.w;
    const specs = [
      `موکاپ: ${shape.label} — رنگ ${colorName}`,
      ...layers.map((l) => {
        const b = layerBox(l);
        const dims = `${faNum(b.w * cmPerUnit)}×${faNum(b.h * cmPerUnit)} سانتی‌متر`;
        if (l.type === "image") {
          const flags = [l.knockout ? "بدون پس‌زمینه" : null, l.blend === "multiply" ? "ادغام بافت" : null].filter(Boolean).join("، ");
          return `طرح «${l.name.slice(0, 30)}» حدود ${dims}، چرخش ${faNum(l.rot)}°${flags ? ` (${flags})` : ""}`;
        }
        return `متن «${l.text}» با فونت ${fonts.find((f) => f.id === l.font)?.name}، رنگ ${l.color}`;
      }),
      ...(kind === "lanyard" ? [repeat ? "طرح به صورت تکراری در طول بند" : "طرح تکی روی بند"] : []),
    ];
    addItem({
      id: uid("q"),
      productSlug: product.slug,
      productName: product.name,
      categorySlug: product.categorySlug,
      materialId: product.materials[0].id,
      materialName: product.materials[0].name,
      methodId: method,
      methodName: printMethods[method].name,
      qty,
      unit: product.unit,
      rush,
      unitPrice: quote.unitPrice,
      total: quote.total,
      leadDays: quote.leadDays,
      preview,
      specs,
      createdAt: Date.now(),
    });
    setNotice("طرح با مشخصات فنی به سبد استعلام اضافه شد.");
    setDrawer(true);
  };

  const designOpacity = 1;

  const renderLayer = (l: Layer) => {
    if (l.type === "image") {
      const copies = kind === "lanyard" && repeat ? Array.from({ length: 13 }, (_, i) => (i - 6) * (l.w + 18)) : [0];
      return copies.map((off) => (
        <image
          key={off}
          href={l.src}
          x={-l.w / 2 + off}
          y={-l.h / 2}
          width={l.w}
          height={l.h}
          preserveAspectRatio="xMidYMid meet"
          style={l.blend === "multiply" ? { mixBlendMode: "multiply" } : undefined}
        />
      ));
    }
    const fontCss = fonts.find((f) => f.id === l.font)?.css ?? fonts[0].css;
    const copies = kind === "lanyard" && repeat ? Array.from({ length: 9 }, (_, i) => (i - 4) * (textBox(l).w + 30)) : [0];
    return copies.map((off) => (
      <text
        key={off}
        x={off}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fill={l.color}
        fontSize={l.size}
        fontWeight={l.bold ? 800 : 400}
        style={{ fontFamily: fontCss }}
        direction="rtl"
      >
        {l.text}
      </text>
    ));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      {/* بوم */}
      <div className="card relative overflow-hidden p-3 sm:p-4">
        <div className="mb-3 flex items-center gap-2">
          <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto" role="tablist" aria-label="انتخاب محصول پایه">
            {kinds.map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={kind === k}
                onClick={() => {
                  setKind(k);
                  setSelected(null);
                  setNotice(null);
                }}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition",
                  kind === k ? "bg-ink-950 text-white" : "bg-ink-50 text-ink-600 hover:bg-ink-100",
                )}
              >
                {k === "magic-mug" && <Flame className="h-3.5 w-3.5 text-orange-400" />}
                {shapes[k].label}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-xl bg-ink-50 p-1">
            <button
              type="button"
              onClick={undo}
              disabled={past.length === 0}
              className="rounded-lg p-1.5 text-ink-600 transition hover:bg-white disabled:opacity-35"
              title="بازگشت (Ctrl+Z)"
              aria-label="بازگشت به مرحله قبل"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              className="rounded-lg p-1.5 text-ink-600 transition hover:bg-white disabled:opacity-35"
              title="جلو رفتن (Ctrl+Shift+Z)"
              aria-label="انجام دوباره"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative aspect-square w-full overflow-hidden rounded bg-field">
          <svg
            ref={svgRef}
            viewBox={`${shape.area.x - 14} ${shape.area.y - 14} ${shape.area.w + 28} ${shape.area.h + 28}`}
            className="h-full w-full touch-none select-none outline-none"
            onPointerMove={onMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerDown={() => setSelected(null)}
            onKeyDown={onKeyDown}
            tabIndex={0}
            role="application"
            aria-label={`بوم موکاپ ${shape.label}. برای جابه‌جایی لایه انتخاب‌شده از کلیدهای جهت‌نما استفاده کنید.`}
          >
            <defs>
              <clipPath id={`${svgUid}-clip`}>
                <path d={shape.clip} />
              </clipPath>
            </defs>
            <g data-product>
              {/* تخته طرح: ناحیه چاپ با رنگ محصول و الگوی شفافیت */}
              <rect x={shape.area.x - 14} y={shape.area.y - 14} width={shape.area.w + 28} height={shape.area.h + 28} fill="#e9edf3" />
              <path d={shape.clip} fill={kind === "magic-mug" ? "#ffffff" : color} stroke="rgba(11,22,56,.25)" strokeWidth="0.6" />
            </g>
            <g clipPath={`url(#${svgUid}-clip)`} opacity={designOpacity}>
              {layers.map((l) => (
                <g
                  key={l.id}
                  transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}
                  onPointerDown={(e) => startDrag(e, l.id, "move")}
                  className="cursor-move"
                >
                  {renderLayer(l)}
                </g>
              ))}
            </g>


            {/* راهنمای ناحیه چاپ و دستگیره‌ها (در خروجی حذف می‌شوند) */}
            <path data-ui d={shape.clip} fill="none" stroke="#e00a73" strokeOpacity=".45" strokeWidth="1" strokeDasharray="4 4" pointerEvents="none" />
            {sel &&
              (() => {
                const b = layerBox(sel);
                return (
                  <g data-ui transform={`translate(${sel.x} ${sel.y}) rotate(${sel.rot})`}>
                    <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} fill="none" stroke="#00aeef" strokeWidth="1.2" strokeDasharray="3 2" pointerEvents="none" />
                    <line x1="0" y1={-b.h / 2} x2="0" y2={-b.h / 2 - 18} stroke="#00aeef" strokeWidth="1.2" />
                    <circle cx="0" cy={-b.h / 2 - 22} r="7" fill="#fff" stroke="#00aeef" strokeWidth="2" className="cursor-grab" onPointerDown={(e) => startDrag(e, sel.id, "rotate")} />
                    <rect x={b.w / 2 - 6} y={b.h / 2 - 6} width="12" height="12" rx="3" fill="#00aeef" stroke="#fff" strokeWidth="2" className="cursor-nwse-resize" onPointerDown={(e) => startDrag(e, sel.id, "scale")} />
                  </g>
                );
              })()}
          </svg>

          {!view3d && (
            <button
              type="button"
              onClick={() => setView3d(true)}
              className="absolute bottom-2 left-2 z-10 w-[34%] max-w-[190px] overflow-hidden rounded-2xl border border-white/80 bg-[radial-gradient(circle_at_50%_35%,#ffffff,#dde6f1)] shadow-lift"
              aria-label="پیش‌نمایش واقعی؛ برای بزرگ‌کردن بزنید"
            >
              {pip ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pip} alt="" className="aspect-square w-full object-contain" />
              ) : (
                <span className="grid aspect-square w-full place-items-center text-[11px] text-ink-500">در حال ساخت…</span>
              )}
              <span className="block bg-ink-950/80 py-1 text-center text-[11px] font-bold text-white">نمای واقعی</span>
            </button>
          )}
          {view3d && (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#f8fafc,#dde6f1)]">
              <Viewer3D key={kind} kind={kind} src={design3d} color={kind === "mug" ? undefined : color} heat={kind === "magic-mug" ? heat : undefined} className="h-full w-full" />
            </div>
          )}
          <div className="absolute right-2 top-2 z-10 flex gap-1 rounded-full bg-white/85 p-1 text-xs font-bold shadow-soft backdrop-blur" role="tablist" aria-label="نوع نمایش">
            <button type="button" role="tab" aria-selected={!view3d} onClick={() => setView3d(false)} className={cn("rounded-full px-3 py-1.5", !view3d ? "bg-ink-950 text-white" : "text-ink-700")}>طراحی</button>
            <button type="button" role="tab" aria-selected={view3d} onClick={() => setView3d(true)} className={cn("rounded-full px-3 py-1.5", view3d ? "bg-ink-950 text-white" : "text-ink-700")}>نمای واقعی سه‌بعدی</button>
          </div>

          {knockingOut && (
            <div className="absolute inset-0 grid place-items-center bg-white/50 backdrop-blur-[2px]">
              <span className="glass-strong flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-ink-900">
                <Loader2 className="h-4 w-4 animate-spin text-brand-600" /> در حال حذف پس‌زمینه طرح...
              </span>
            </div>
          )}

          {/* افکت بخار ماگ جادویی */}
          {view3d && kind === "magic-mug" && heat > 0.2 && (
            <div className="pointer-events-none absolute left-[38%] top-[8%] flex gap-4" aria-hidden>
              {[0, 0.5, 1].map((d) => (
                <span key={d} className="block h-10 w-2 rounded-full bg-ink-300/60 blur-[2px] animate-steam" style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
          )}

          {layers.length === 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs font-medium text-ink-500">
              طرح بسازید، فایل آپلود کنید یا متن اضافه کنید
            </div>
          )}
        </div>

        {kind === "magic-mug" && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded bg-field p-3">
            <button onClick={() => { setView3d(true); animateHeat(1); }} disabled={view3d && heat > 0.98} className="btn !bg-orange-500 !py-2 text-white hover:!bg-orange-600">
              <Flame className="h-4 w-4" /> آزمایش آب جوش
            </button>
            <button onClick={() => { setView3d(true); animateHeat(0); }} disabled={view3d && heat < 0.02} className="btn-ghost !py-2">
              <Snowflake className="h-4 w-4 text-cyan-600" /> سرد شدن
            </button>
            <div className="mr-auto flex items-center gap-2 text-xs font-semibold text-ink-600">
              دمای ماگ: <span className="font-bold text-ink-900">{faNum(22 + heat * 63)}°C</span>
            </div>
            <p className="w-full text-[11px] leading-5 text-ink-500">طرح در ماگ سرد مخفی است و با ریختن مایعی داغ‌تر از ۴۵ درجه ظاهر می‌شود.</p>
          </div>
        )}
      </div>

      {/* پنل کنترل */}
      <div className="space-y-4">
        <div className="card p-4">
          <p className="label">رنگ {shape.label}</p>
          <div className="flex flex-wrap gap-2">
            {shape.colors.map((c) => (
              <button
                key={c.hex}
                onClick={() => setColors((cs) => ({ ...cs, [kind]: c.hex }))}
                className={cn("h-8 w-8 rounded-full border-2 transition", color === c.hex ? "scale-110 border-brand-500 ring-2 ring-brand-200" : "border-ink-200")}
                style={{ background: c.hex }}
                title={c.name}
                aria-label={c.name}
                aria-pressed={color === c.hex}
              />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => fileRef.current?.click()} className="btn-ghost !px-2 !py-2.5 text-xs">
              <ImagePlus className="h-4 w-4" /> آپلود طرح
            </button>
            <button onClick={addText} className="btn-ghost !px-2 !py-2.5 text-xs">
              <Type className="h-4 w-4" /> افزودن متن
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          {uploadError && <p className="mt-2 text-xs text-red-600">{uploadError}</p>}
          {kind === "lanyard" && (
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-700">
              <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} className="accent-brand-600" />
              <Repeat className="h-3.5 w-3.5" /> تکرار طرح در طول بند
            </label>
          )}
        </div>

        {sel && (
          <div className="card space-y-3 p-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">{sel.type === "text" ? "ویرایش متن" : "ویرایش طرح"}</p>
              <div className="flex gap-1">
                <button onClick={() => center(sel.id)} className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-50" title="وسط‌چین" aria-label="وسط‌چین">
                  <AlignCenter className="h-4 w-4" />
                </button>
                <button onClick={() => duplicate(sel.id)} className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-50" title="تکثیر" aria-label="تکثیر">
                  <Copy className="h-4 w-4" />
                </button>
                <button onClick={() => remove(sel.id)} className="rounded-lg p-1.5 text-ink-500 hover:bg-red-50 hover:text-red-600" title="حذف" aria-label="حذف">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {sel.type === "text" && (
              <>
                <input value={sel.text} onChange={(e) => update(sel.id, { text: e.target.value.slice(0, 40) })} className="input" aria-label="متن" />
                <div className="grid grid-cols-4 gap-1.5">
                  {fonts.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => update(sel.id, { font: f.id }, true)}
                      className={cn("rounded-lg border px-1 py-2 text-sm", sel.font === f.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200")}
                      style={{ fontFamily: f.css }}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input type="color" value={sel.color} onChange={(e) => update(sel.id, { color: e.target.value })} className="h-9 w-12 cursor-pointer rounded-lg" aria-label="رنگ متن" />
                  <button onClick={() => update(sel.id, { bold: !sel.bold }, true)} className={cn("grid h-9 w-9 place-items-center rounded-lg border", sel.bold ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200")} aria-label="پررنگ" aria-pressed={sel.bold}>
                    <Bold className="h-4 w-4" />
                  </button>
                  <label className="flex flex-1 items-center gap-2 text-xs text-ink-600">
                    اندازه
                    <input type="range" min={8} max={140} value={sel.size} onChange={(e) => update(sel.id, { size: Number(e.target.value) })} className="flex-1 accent-brand-600" />
                  </label>
                </div>
              </>
            )}
            {sel.type === "image" && (
              <>
                <label className="flex items-center gap-2 text-xs text-ink-600">
                  اندازه
                  <input
                    type="range"
                    min={10}
                    max={400}
                    value={Math.round(sel.w)}
                    onChange={(e) => {
                      const w = Number(e.target.value);
                      update(sel.id, { w, h: (sel.h / sel.w) * w });
                    }}
                    className="flex-1 accent-brand-600"
                  />
                </label>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={knockingOut}
                    onClick={() => void toggleKnockout(sel, !sel.knockout)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold transition",
                      sel.knockout ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 bg-white/70 text-ink-700 hover:bg-ink-50",
                    )}
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    {sel.knockout ? "پس‌زمینه حذف شد" : "حذف پس‌زمینه سفید"}
                  </button>
                  <button
                    type="button"
                    onClick={() => update(sel.id, { blend: sel.blend === "multiply" ? "normal" : "multiply" }, true)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold transition",
                      sel.blend === "multiply" ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 bg-white/70 text-ink-700 hover:bg-ink-50",
                    )}
                    title="برای پارچه‌های روشن، پس‌زمینه سفید را محو و بافت پارچه را نمایان می‌کند"
                  >
                    <Blend className="h-3.5 w-3.5" />
                    ادغام با بافت
                  </button>
                </div>

                {sel.knockout && (
                  <label className="flex items-center gap-2 text-[11px] text-ink-600">
                    حساسیت حذف
                    <input
                      type="range"
                      min={15}
                      max={95}
                      value={sel.knockoutTolerance}
                      onChange={(e) => update(sel.id, { knockoutTolerance: Number(e.target.value) })}
                      onPointerUp={(e) => void toggleKnockout(sel, true, Number((e.target as HTMLInputElement).value))}
                      onKeyUp={(e) => void toggleKnockout(sel, true, Number((e.target as HTMLInputElement).value))}
                      className="flex-1 accent-brand-600"
                    />
                    <span className="w-7 text-left font-bold">{faNum(sel.knockoutTolerance)}</span>
                  </label>
                )}
              </>
            )}
            <label className="flex items-center gap-2 text-xs text-ink-600">
              <RotateCw className="h-3.5 w-3.5" /> چرخش
              <input type="range" min={-180} max={180} value={sel.rot} onChange={(e) => update(sel.id, { rot: Number(e.target.value) })} className="flex-1 accent-brand-600" />
              <span className="w-10 text-left font-bold">{faNum(sel.rot)}°</span>
            </label>
          </div>
        )}

        {layers.length > 0 && (
          <div className="card p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-ink-500">
              <Layers className="h-3.5 w-3.5" /> لایه‌ها
            </p>
            <ul className="space-y-1">
              {[...layers].reverse().map((l) => (
                <li key={l.id} className={cn("flex items-center gap-2 rounded-xl px-2 py-1.5 text-xs", selected === l.id ? "bg-brand-50" : "hover:bg-ink-50")}>
                  <button onClick={() => setSelected(l.id)} className="flex min-w-0 flex-1 items-center gap-2 text-right">
                    {l.type === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.src} alt="" className="h-7 w-7 rounded-md bg-ink-50 object-contain" />
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded-md bg-ink-100"><Type className="h-3.5 w-3.5" /></span>
                    )}
                    <span className="truncate font-medium">{l.type === "image" ? l.name : l.text}</span>
                  </button>
                  <button onClick={() => move(l.id, 1)} className="rounded p-1 text-ink-400 hover:text-ink-800" aria-label="بالا آوردن لایه"><Plus className="h-3.5 w-3.5" /></button>
                  <button onClick={() => move(l.id, -1)} className="rounded p-1 text-ink-400 hover:text-ink-800" aria-label="پایین بردن لایه"><Minus className="h-3.5 w-3.5" /></button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card space-y-3 p-4">
          <p className="text-sm font-bold">سفارش همین طرح</p>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="label">تیراژ</span>
              <input
                inputMode="numeric"
                value={faNum(qty).replace(/٬/g, "")}
                onChange={(e) => {
                  const n = Number(toEnDigits(e.target.value).replace(/\D/g, ""));
                  setQty(Math.max(1, Math.min(20000, n || 1)));
                }}
                className="input !py-2.5"
              />
            </label>
            <label>
              <span className="label">تحویل</span>
              <select value={rush ? "rush" : "normal"} onChange={(e) => setRush(e.target.value === "rush")} className="input !py-2.5">
                <option value="normal">عادی</option>
                <option value="rush">فوری</option>
              </select>
            </label>
          </div>
          {quote && product && (
            <div className="rounded-2xl bg-ink-50 p-3 text-xs leading-6 text-ink-600">
              <div className="flex justify-between"><span>محصول</span><span className="font-bold text-ink-800">{product.name.replace(/^چاپ (روی )?/, "")}</span></div>
              <div className="flex justify-between"><span>روش پیشنهادی</span><span className="font-bold text-ink-800">{printMethods[method].name}</span></div>
              <div className="flex justify-between"><span>فی هر عدد</span><span className="font-bold text-ink-800">{toman(quote.unitPrice)}</span></div>
              <div className="flex justify-between"><span>زمان تولید</span><span className="font-bold text-ink-800">{faNum(quote.leadDays)} روز کاری</span></div>
              <div className="mt-1 flex justify-between pt-1 text-sm"><span>جمع تخمینی</span><span className="font-bold text-brand-700">{toman(quote.total)}</span></div>
            </div>
          )}
          <button onClick={order} className="btn-primary w-full">
            <ShoppingBag className="h-4 w-4" /> ثبت سفارش مستقیم این طرح
          </button>
          <button onClick={download} disabled={layers.length === 0} className="btn-ghost w-full !py-2.5 text-xs">
            <ArrowDownToLine className="h-4 w-4" /> دانلود تصویر موکاپ
          </button>
          {notice && <p className="text-center text-xs font-semibold text-emerald-700">{notice}</p>}
        </div>
      </div>
    </div>
  );
}
