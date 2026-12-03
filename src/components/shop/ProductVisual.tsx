"use client";

import { useEffect, useState } from "react";
import { getDesign, type ReadyDesign } from "@/lib/readyDesigns";
import { DesignFrame, type FrameKind } from "./DesignFrame";

export const DESIGN_CHANGE_EVENT = "chapinik:design-change";

/** تصویر محصول؛ با انتخاب کد طرح در فرم سفارش، همان طرح روی محصول نشان داده می‌شود */
export function ProductVisual({ sample, frame, id }: { sample: ReadyDesign; frame: FrameKind; id: string }) {
  const [design, setDesign] = useState<ReadyDesign>(sample);
  useEffect(() => {
    const onChange = (e: Event) => setDesign(getDesign(String((e as CustomEvent<string>).detail ?? "")) ?? sample);
    window.addEventListener(DESIGN_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(DESIGN_CHANGE_EVENT, onChange);
  }, [sample]);
  const chosen = design.code !== sample.code;
  return (
    <>
      <DesignFrame design={design} frame={frame} id={id} className="mx-auto aspect-square w-full max-w-[420px]" />
      <p className="mt-2 text-center text-sm text-ink-300" aria-live="polite">
        {chosen ? `طرح انتخابی شما: ${design.title} (${design.code})` : `پیش‌نمایش با طرح آماده ${sample.code}؛ طرح خودتان جایگزین می‌شود.`}
      </p>
    </>
  );
}
