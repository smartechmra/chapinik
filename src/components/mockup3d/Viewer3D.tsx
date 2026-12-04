"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { PresentationControls } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildProduct, frameCamera, loadImage, studioLights, type BuiltProduct, type MockKind } from "@/lib/mockup3d/builders";

function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.7;
    const lights = studioLights();
    scene.add(lights);
    return () => {
      scene.remove(lights);
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Product({ kind, src, color, heat, ink, onReady }: { kind: MockKind; src: string | null; color?: string; heat: number; ink?: number; onReady: () => void }) {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const [built, setBuilt] = useState<BuiltProduct | null>(null);
  const heatRef = useRef(heat);
  heatRef.current = heat;
  const inkRef = useRef(ink);
  inkRef.current = ink;

  useEffect(() => {
    let cancelled = false;
    let product: BuiltProduct | null = null;
    (async () => {
      const img = src ? await loadImage(src).catch(() => null) : null;
      if (cancelled) return;
      product = buildProduct(kind, img, { color, heat: heatRef.current });
      if (inkRef.current !== undefined) product.setInk?.(inkRef.current);
      frameCamera(camera as THREE.PerspectiveCamera, product.group, 0.98);
      setBuilt(product);
      onReady();
      invalidate();
    })();
    return () => {
      cancelled = true;
      product?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, src, color, camera, invalidate]);

  useEffect(() => {
    built?.setHeat?.(heat);
    invalidate();
  }, [built, heat, invalidate]);

  useEffect(() => {
    if (ink === undefined) return;
    built?.setInk?.(ink);
    invalidate();
  }, [built, ink, invalidate]);

  return built ? <primitive object={built.group} /> : null;
}

/** نمایشگر سه‌بعدی تعاملی محصول: بکشید تا بچرخد؛ برای ماگ جادویی آزمایش آب جوش */
export default function Viewer3D({ kind, src, color, className, heat: heatProp, ink }: { kind: MockKind; src: string | null; color?: string; className?: string; heat?: number; ink?: number }) {
  const [ready, setReady] = useState(false);
  const [innerHeat, setHeat] = useState(1);
  const heat = heatProp ?? innerHeat;
  const raf = useRef<number | null>(null);

  const animateHeat = (to: number) => {
    if (raf.current) cancelAnimationFrame(raf.current);
    const from = heat;
    const start = performance.now();
    const dur = to > from ? 2600 : 1800;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setHeat(from + (to - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  return (
    <div className={`relative ${className ?? ""}`}>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 30, position: [0, 0, 5] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        style={{ touchAction: "pan-y" }}
        aria-label="نمای سه‌بعدی محصول؛ برای چرخاندن بکشید"
      >
        <StudioEnvironment />
        <PresentationControls global={false} cursor snap polar={[-0.35, 0.35]} azimuth={[-1.1, 1.1]} speed={1.4}>
          <Product kind={kind} src={src} color={color} heat={heat} ink={ink} onReady={() => setReady(true)} />
        </PresentationControls>
      </Canvas>
      {!ready && <div className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-ink-300">در حال ساخت نمای سه‌بعدی…</div>}
      {ready && (
        <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[13px] text-ink-300">برای چرخاندن، محصول را بکشید</p>
      )}
      {ready && kind === "magic-mug" && heatProp === undefined && (
        <div className="absolute left-3 top-3 flex gap-2">
          <button type="button" onClick={() => animateHeat(1)} className="rounded-full bg-brand-500 px-3 py-1.5 text-sm font-bold text-ink-950">آب جوش بریزید</button>
          <button type="button" onClick={() => animateHeat(0)} className="glass-dark rounded-full px-3 py-1.5 text-sm text-white">سرد شود</button>
        </div>
      )}
    </div>
  );
}
