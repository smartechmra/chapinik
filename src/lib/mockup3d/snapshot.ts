// عکس‌برداری از موکاپ سه‌بعدی با یک رندرر مشترک (برای کارت‌های گالری و فهرست‌ها)
// به‌جای ده‌ها بوم WebGL، هر کارت یک تصویر WebP واقعی می‌گیرد.

import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildProduct, frameCamera, loadImage, studioLights, type BuildOptions, type MockKind } from "./builders";

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let queue: Promise<unknown> = Promise.resolve();
const cache = new Map<string, Promise<string>>();

const SIZE = 720;

function setup() {
  if (renderer) return true;
  try {
    const canvas = document.createElement("canvas");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(SIZE, SIZE, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    scene.add(studioLights());
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    return true;
  } catch {
    renderer = null;
    return false;
  }
}

async function render(kind: MockKind, src: string | null, opts: BuildOptions, size: number): Promise<string> {
  if (!setup() || !renderer || !scene || !camera) throw new Error("webgl unavailable");
  renderer.setSize(size, size, false);
  const img = src ? await loadImage(src) : null;
  const product = buildProduct(kind, img, opts);
  scene.add(product.group);
  frameCamera(camera, product.group);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/webp", 0.9);
  scene.remove(product.group);
  product.dispose();
  return url;
}

/** تصویر موکاپ را (با کش) برمی‌گرداند؛ درخواست‌ها پشت سر هم اجرا می‌شوند */
export function mockupSnapshot(kind: MockKind, src: string | null, opts: BuildOptions = {}, size = SIZE): Promise<string> {
  const key = `${kind}|${size}|${opts.color ?? ""}|${opts.heat ?? ""}|${src ?? ""}`;
  const hit = cache.get(key);
  if (hit) return hit;
  // کش محدود (طرح‌های استودیو مدام عوض می‌شوند)
  if (cache.size > 80) cache.delete(cache.keys().next().value as string);
  const job = queue.then(() => render(kind, src, opts, size));
  queue = job.catch(() => undefined);
  cache.set(key, job);
  job.catch(() => cache.delete(key));
  return job;
}
