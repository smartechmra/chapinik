"use client";

import { useEffect, useState } from "react";
import { getDesign, type ReadyDesign } from "@/lib/readyDesigns";
import type { FrameKind } from "./DesignFrame";
import { Mockup3D } from "@/components/mockup3d/Mockup";

export const DESIGN_CHANGE_EVENT = "chapinik:design-change";

/** تصویر محصول؛ با انتخاب کد طرح در فرم سفارش، همان طرح روی محصول نشان داده می‌شود */
export function ProductVisual({ sample, frame, id, slug }: { sample: ReadyDesign; frame: FrameKind; id: string; slug?: string }) {
  const [design, setDesign] = useState<ReadyDesign>(sample);
  useEffect(() => {
    const onChange = (e: Event) => setDesign(getDesign(String((e as CustomEvent<string>).detail ?? "")) ?? sample);
    window.addEventListener(DESIGN_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(DESIGN_CHANGE_EVENT, onChange);
  }, [sample]);
  const chosen = design.code !== sample.code;
  return (
    <>
      <Mockup3D design={design} frame={frame} slug={slug} id={id} className="mx-auto aspect-square w-full max-w-[520px]" />
      <p className="mt-2 text-center text-sm text-ink-300" aria-live="polite">
        {chosen ? `طرح انتخابی شما: ${design.title} (${design.code})` : `پیش‌نمایش با طرح آماده ${sample.code}؛ طرح خودتان جایگزین می‌شود.`}
      </p>
    </>
  );
}
