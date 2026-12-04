"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { MockKind } from "@/lib/mockup3d/builders";
import { designDataUrl, type ReadyDesign } from "@/lib/readyDesigns";
import { DesignFrame, type FrameKind } from "@/components/shop/DesignFrame";
import { cn } from "@/lib/format";

/** قاب دوبعدی → نوع موکاپ سه‌بعدی */
export function toMockKind(frame: FrameKind, slug?: string): MockKind {
  if (slug === "magic-mug") return "magic-mug";
  return frame;
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const Viewer3D = dynamic(() => import("./Viewer3D"), { ssr: false });

/** نمای سه‌بعدی تعاملی؛ تا بارگذاری (یا بدون WebGL) نسخه دوبعدی نشان داده می‌شود */
export function Mockup3D({ design, frame, slug, id, className, color }: { design: ReadyDesign; frame: FrameKind; slug?: string; id: string; className?: string; color?: string }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  useEffect(() => setWebgl(hasWebGL()), []);
  const flat = <DesignFrame design={design} frame={frame} id={id} className="h-full w-full" />;
  return (
    <div className={cn("relative", className)}>
      {webgl ? (
        <Fallback fallback={flat}>
          <Viewer3D kind={toMockKind(frame, slug)} src={designDataUrl(design)} color={color} className="h-full w-full" />
        </Fallback>
      ) : (
        flat
      )}
    </div>
  );
}

/** تصویر واقعی موکاپ برای کارت‌ها: وقتی کارت دیده شد، یک عکس سه‌بعدی ساخته می‌شود.
 *  یا design (طرح آماده) بدهید، یا src (هر تصویر طرح) به‌همراه label. */
export function MockupImage({ design, src, label, frame, slug, id, className, color }: { design?: ReadyDesign; src?: string; label?: string; frame: FrameKind; slug?: string; id: string; className?: string; color?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const kind = toMockKind(frame, slug);
  const designSrc = src ?? (design ? designDataUrl(design) : null);
  const name = label ?? design?.title ?? "";

  useEffect(() => {
    setUrl(null);
    const el = ref.current;
    if (!el || !hasWebGL()) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        import("@/lib/mockup3d/snapshot")
          .then(({ mockupSnapshot }) => mockupSnapshot(kind, designSrc, { color }))
          .then((u) => {
            if (!cancelled) setUrl(u);
          })
          .catch(() => undefined);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [designSrc, kind, color]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={name ? `موکاپ ${name}` : "موکاپ محصول"} className="h-full w-full animate-fade-up object-contain" />
      ) : design ? (
        <div className="h-full w-full opacity-60">
          <DesignFrame design={design} frame={frame} id={id} className="h-full w-full" />
        </div>
      ) : (
        <div className="h-full w-full animate-pulse rounded-2xl bg-white/40" aria-hidden />
      )}
    </div>
  );
}
