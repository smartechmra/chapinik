// موتور موکاپ سه‌بعدی چاپی نیک (three.js خالص؛ هم برای نمایشگر تعاملی و هم برای عکس‌برداری کارت‌ها)
// هر محصول با هندسه واقعی، جنس فیزیکی (سرامیک براق، مخمل، پارچه بافت‌دار) و چاپ طرح روی سطح ساخته می‌شود.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { realCap, type GarmentKit } from "./garments";
import { inflatedTshirt } from "./tshirt";

export type MockKind = "mug" | "magic-mug" | "tshirt" | "cushion" | "tote" | "coaster" | "runner" | "flag" | "lanyard" | "cap" | "swatch";

export interface BuildOptions {
  /** رنگ پایه محصول (تیشرت، کلاه، بند) */
  color?: string;
  /** برای ماگ جادویی: ۰ سرد (مشکی) تا ۱ داغ (طرح کامل) */
  heat?: number;
}

export interface BuiltProduct {
  group: THREE.Group;
  /** به‌روزرسانی دمای ماگ جادویی بدون ساخت دوباره */
  setHeat?: (heat: number) => void;
  /** شدت چاپ (۰ محصول خام تا ۱ چاپ کامل) برای انیمیشن پرس */
  setInk?: (ink: number) => void;
  dispose: () => void;
}

/* ------------------------------------------------------------------ */
/* ابزارهای بافت                                                        */
/* ------------------------------------------------------------------ */

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    if (!src.startsWith("data:") && !src.startsWith("blob:")) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

type Img = HTMLImageElement | null;

function imgSize(img: HTMLImageElement) {
  return { w: img.naturalWidth || img.width || 600, h: img.naturalHeight || img.height || 600 };
}

/** طرح را داخل کادر جا می‌دهد (بدون برش) */
function drawContain(ctx: CanvasRenderingContext2D, img: Img, x: number, y: number, w: number, h: number) {
  if (!img) return;
  const s = imgSize(img);
  const k = Math.min(w / s.w, h / s.h);
  const dw = s.w * k;
  const dh = s.h * k;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** طرح کل کادر را می‌پوشاند (با برش) */
function drawCover(ctx: CanvasRenderingContext2D, img: Img, x: number, y: number, w: number, h: number) {
  if (!img) return;
  const s = imgSize(img);
  const k = Math.max(w / s.w, h / s.h);
  const dw = s.w * k;
  const dh = s.h * k;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function luminance(hex: string) {
  const c = new THREE.Color(hex);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
}

/** بافت ریز پارچه (تاروپود) برای bumpMap؛ یک بار ساخته و بازاستفاده می‌شود */
let weaveCache: THREE.Texture | null = null;
function weave(): THREE.Texture {
  if (weaveCache) return weaveCache;
  const { c, ctx } = makeCanvas(256, 256);
  const img = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const warp = (x >> 1) % 2 === 0;
      const weft = (y >> 1) % 2 === 0;
      let v = warp !== weft ? 150 : 105;
      v += (Math.sin(x * 0.9) + Math.sin(y * 1.3)) * 6 + (Math.random() - 0.5) * 38;
      const i = (y * 256 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, v));
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  weaveCache = t;
  return t;
}

function fabricBump(repeat: number) {
  const t = weave().clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.needsUpdate = true;
  return t;
}

/** سایه نرم زیر محصول */
function blobShadow(width: number, depth: number, opacity = 0.42) {
  const { c, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, `rgba(11,22,56,${opacity})`);
  g.addColorStop(0.55, `rgba(11,22,56,${opacity * 0.35})`);
  g.addColorStop(1, "rgba(11,22,56,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  m.userData.noFrame = true;
  return m;
}

/** جابه‌جایی رأس‌های یک صفحه با تابع (برای چین، برآمدگی و خم) */
function deform(geo: THREE.BufferGeometry, fn: (v: THREE.Vector3) => void) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    fn(v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function disposeGroup(group: THREE.Object3D) {
  group.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) {
      for (const key of ["map", "bumpMap", "alphaMap", "roughnessMap"] as const) {
        const t = (m as THREE.MeshStandardMaterial)[key];
        if (t && t !== weaveCache) t.dispose();
      }
      m.dispose();
    }
  });
}

/* ------------------------------------------------------------------ */
/* محصولات                                                              */
/* ------------------------------------------------------------------ */

function mug(img: Img, magic: boolean, heat0: number): BuiltProduct {
  const g = new THREE.Group();
  const R = 0.62;
  const H = 1.34;
  const { c, ctx } = makeCanvas(2400, 820);
  const black = new THREE.Color("#121317");
  const white = new THREE.Color("#ffffff");

  let ink = 1;
  const paint = (heat: number) => {
    const bg = magic ? black.clone().lerp(white, heat) : white;
    ctx.globalAlpha = 1;
    ctx.fillStyle = `#${bg.getHexString()}`;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalAlpha = magic ? Math.max(0, Math.min(1, (heat - 0.15) / 0.85)) : ink;
    // طرح روی وجه جلوی ماگ (وسط بوم = روبه‌روی دوربین)
    drawContain(ctx, img, 2400 * 0.5 - 470, 70, 940, 680);
    ctx.globalAlpha = 1;
  };
  paint(magic ? heat0 : 1);
  const tex = toTexture(c);

  const ceramic = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: tex,
    roughness: magic ? 0.42 : 0.14,
    clearcoat: magic ? 0.35 : 1,
    clearcoatRoughness: 0.06,
  });
  const bodyColor = magic ? "#16171b" : "#ffffff";
  const glaze = new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: magic ? 0.4 : 0.12, clearcoat: magic ? 0.3 : 1, clearcoatRoughness: 0.06 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.985, H, 160, 1, true, Math.PI, Math.PI * 2), ceramic);
  g.add(body);

  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.93, R * 0.92, H * 0.97, 96, 1, true), new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: 0.16, clearcoat: 1, side: THREE.BackSide }));
  inner.position.y = 0.01;
  g.add(inner);

  const innerBottom = new THREE.Mesh(new THREE.CircleGeometry(R * 0.92, 64), glaze);
  innerBottom.rotation.x = -Math.PI / 2;
  innerBottom.position.y = -H / 2 + 0.09;
  g.add(innerBottom);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 0.965, R * 0.036, 20, 160), glaze);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = H / 2;
  g.add(rim);

  const base = new THREE.Mesh(new THREE.CircleGeometry(R * 0.985, 64), glaze);
  base.rotation.x = Math.PI / 2;
  base.position.y = -H / 2;
  g.add(base);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.072, 32, 120, Math.PI * 1.05), glaze);
  handle.rotation.z = -Math.PI / 2 - Math.PI * 0.025;
  handle.scale.set(1, 1.18, 1.25);
  handle.position.set(R - 0.03, 0.02, 0);
  g.add(handle);

  const shadow = blobShadow(2.1, 1.5, 0.5);
  shadow.position.y = -H / 2 - 0.005;
  g.add(shadow);

  g.rotation.y = -0.42;
  return {
    group: g,
    setHeat: magic
      ? (h) => {
          paint(h);
          tex.needsUpdate = true;
        }
      : undefined,
    setInk: magic
      ? undefined
      : (v) => {
          ink = v;
          paint(1);
          tex.needsUpdate = true;
        },
    dispose: () => disposeGroup(g),
  };
}

function cushion(img: Img): BuiltProduct {
  const g = new THREE.Group();
  const { c, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = "#e8e1d4";
  ctx.fillRect(0, 0, 1024, 1024);
  drawCover(ctx, img, 0, 0, 1024, 1024);
  const velvet = (map?: THREE.Texture, color = "#ffffff") =>
    new THREE.MeshPhysicalMaterial({ map, color, roughness: 0.78, sheen: 1, sheenRoughness: 0.32, sheenColor: new THREE.Color("#ffffff"), bumpMap: fabricBump(10), bumpScale: 0.5, side: THREE.DoubleSide });

  const geo = (sign: number) =>
    deform(new THREE.PlaneGeometry(1.7, 1.7, 110, 110), (v) => {
      const nx = v.x / 0.85;
      const ny = v.y / 0.85;
      const puff = Math.pow(Math.max(0, 1 - nx * nx), 0.42) * Math.pow(Math.max(0, 1 - ny * ny), 0.42);
      // چین‌های کشیدگی از گوشه‌ها به سمت مرکز
      const wrinkle = 0.012 * Math.sin(14 * (Math.abs(nx) - Math.abs(ny))) * Math.pow(Math.abs(nx * ny), 2);
      v.z = sign * (0.36 * puff + wrinkle);
      v.x *= 1 - 0.1 * (1 - ny * ny) * (1 - 0.4 * puff);
      v.y *= 1 - 0.1 * (1 - nx * nx) * (1 - 0.4 * puff);
    });

  const front = new THREE.Mesh(geo(1), velvet(toTexture(c)));
  const back = new THREE.Mesh(geo(-1), velvet(undefined, "#d9d1c3"));
  g.add(front, back);
  const shadow = blobShadow(2.3, 1.1, 0.4);
  shadow.position.y = -0.86;
  g.add(shadow);
  g.rotation.set(-0.12, -0.55, 0.05);
  return { group: g, dispose: () => disposeGroup(g) };
}

function tote(img: Img): BuiltProduct {
  const g = new THREE.Group();
  const canvasColor = "#ece2cd";
  const { c, ctx } = makeCanvas(900, 1040);
  ctx.fillStyle = canvasColor;
  ctx.fillRect(0, 0, 900, 1040);
  ctx.globalCompositeOperation = "multiply";
  drawContain(ctx, img, 150, 250, 600, 600);
  ctx.globalCompositeOperation = "source-over";
  const cloth = (map?: THREE.Texture, color = "#ffffff") => new THREE.MeshStandardMaterial({ map, color, roughness: 1, bumpMap: fabricBump(20), bumpScale: 1.6, side: THREE.DoubleSide });

  const panel = (sign: number) =>
    deform(new THREE.PlaneGeometry(1.3, 1.5, 60, 60), (v) => {
      const nx = v.x / 0.65;
      const t = (0.75 - v.y) / 1.5; // ۰ بالا، ۱ پایین
      v.z = sign * (0.07 * (1 - nx * nx) * (0.25 + 0.75 * t) + 0.01 * Math.sin(8 * v.y + 3 * v.x));
    });
  const front = new THREE.Mesh(panel(1), cloth(toTexture(c)));
  const back = new THREE.Mesh(panel(-1), cloth(undefined, "#d8ccb3"));
  back.position.z = -0.02;
  g.add(front, back);

  const strapMat = cloth(undefined, "#e2d6bd");
  for (const z of [0.02, -0.05]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.72, z),
      new THREE.Vector3(-0.34, 1.12, z),
      new THREE.Vector3(-0.18, 1.42, z),
      new THREE.Vector3(0.18, 1.42, z),
      new THREE.Vector3(0.34, 1.12, z),
      new THREE.Vector3(0.32, 0.72, z),
    ]);
    const strap = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.036, 10, false), strapMat);
    strap.scale.z = 0.4;
    g.add(strap);
  }
  const shadow = blobShadow(1.9, 0.7, 0.4);
  shadow.position.y = -0.78;
  g.add(shadow);
  g.position.y = -0.3;
  g.rotation.y = -0.3;
  return { group: g, dispose: () => disposeGroup(g) };
}

function coaster(img: Img): BuiltProduct {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.6, 0.09, 6, 0.14), new THREE.MeshStandardMaterial({ color: "#6f4f33", roughness: 0.75 }));
  g.add(body);
  const { c, ctx } = makeCanvas(1024, 1024);
  ctx.beginPath();
  ctx.roundRect(4, 4, 1016, 1016, 80);
  ctx.clip();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1024, 1024);
  drawCover(ctx, img, 0, 0, 1024, 1024);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.56), new THREE.MeshPhysicalMaterial({ map: toTexture(c), alphaTest: 0.5, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.1 }));
  top.position.z = 0.046;
  g.add(top);
  g.rotation.x = -1.02;
  g.rotation.z = 0.32;
  const wrap = new THREE.Group();
  wrap.add(g);
  const shadow = blobShadow(2.4, 1.6, 0.4);
  shadow.position.y = -0.62;
  wrap.add(shadow);
  return { group: wrap, dispose: () => disposeGroup(wrap) };
}

function runner(img: Img): BuiltProduct {
  const g = new THREE.Group();
  // میز چوبی
  const { c: wc, ctx: wctx } = makeCanvas(1024, 512);
  wctx.fillStyle = "#8a5a36";
  wctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 140; i++) {
    wctx.strokeStyle = `rgba(${40 + Math.random() * 40},${20 + Math.random() * 20},10,${0.08 + Math.random() * 0.12})`;
    wctx.lineWidth = 1 + Math.random() * 3;
    const y = Math.random() * 512;
    wctx.beginPath();
    wctx.moveTo(0, y);
    wctx.bezierCurveTo(300, y + Math.random() * 30 - 15, 700, y + Math.random() * 30 - 15, 1024, y + Math.random() * 20 - 10);
    wctx.stroke();
  }
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.7), new THREE.MeshPhysicalMaterial({ map: toTexture(wc), roughness: 0.45, clearcoat: 0.4 }));
  table.position.y = -0.05;
  g.add(table);

  const { c, ctx } = makeCanvas(600, 2200);
  ctx.fillStyle = "#f4efe6";
  ctx.fillRect(0, 0, 600, 2200);
  for (let i = 0; i < 3; i++) drawCover(ctx, img, 0, i * 733, 600, 733);
  const geo = deform(new THREE.PlaneGeometry(0.72, 2.5, 30, 160), (v) => {
    // صفحه روی میز خوابیده؛ دو سر از لبه میز آویزان است
    const along = v.y;
    const half = 0.85;
    let y = 0.003;
    let z = along;
    if (Math.abs(along) > half) {
      const over = Math.abs(along) - half;
      z = Math.sign(along) * (half + 0.02 * (1 - Math.exp(-over * 20)));
      y = -over;
    }
    v.set(v.x + 0.006 * Math.sin(20 * along), y, z);
  });
  const runnerMesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: toTexture(c), roughness: 0.7, sheen: 0.6, sheenRoughness: 0.4, bumpMap: fabricBump(12), bumpScale: 0.8, side: THREE.DoubleSide }));
  g.add(runnerMesh);
  g.rotation.set(0.5, -0.55, 0);
  g.position.y = 0.1;
  return { group: g, dispose: () => disposeGroup(g) };
}

function flag(img: Img): BuiltProduct {
  const g = new THREE.Group();
  const pole = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.5, 0),
    new THREE.Vector3(0, 0.6, 0),
    new THREE.Vector3(0.05, 1.12, 0),
    new THREE.Vector3(0.3, 1.38, 0),
    new THREE.Vector3(0.62, 1.46, 0),
  ]);
  const metal = new THREE.MeshStandardMaterial({ color: "#9aa3b2", metalness: 0.7, roughness: 0.3 });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(pole, 120, 0.02, 12, false), metal));
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.24, 0.08, 32), new THREE.MeshStandardMaterial({ color: "#2b2f38", roughness: 0.6 }));
  foot.position.y = -1.52;
  g.add(foot);

  // بادبان پرچم ساحلی با ماسک شکل
  const CW = 520;
  const CH = 1800;
  const { c, ctx } = makeCanvas(CW, CH);
  const shape = new Path2D();
  shape.moveTo(0, 60);
  shape.bezierCurveTo(140, -10, 420, 20, 500, 230);
  shape.bezierCurveTo(540, 700, 470, 1350, 330, 1780);
  shape.lineTo(0, 1780);
  shape.closePath();
  let ink = 1;
  const paintSail = () => {
    ctx.clearRect(0, 0, CW, CH);
    ctx.save();
    ctx.clip(shape);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CW, CH);
    ctx.globalAlpha = ink;
    drawCover(ctx, img, 0, 0, CW, CH);
    ctx.restore();
  };
  paintSail();
  const sailTex = toTexture(c);
  const sailW = 0.72;
  const sailH = 2.5;
  const geo = deform(new THREE.PlaneGeometry(sailW, sailH, 40, 140), (v) => {
    const t = (v.x + sailW / 2) / sailW; // ۰ کنار میله، ۱ لبه آزاد
    v.z = 0.075 * Math.sin(2.6 * v.y + 3.5 * t) * t + 0.02 * Math.sin(7 * v.y) * t;
  });
  const sail = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: sailTex, alphaTest: 0.5, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.5, bumpMap: fabricBump(16), bumpScale: 0.6, side: THREE.DoubleSide }));
  sail.position.set(sailW / 2 + 0.02, 1.47 - sailH / 2, 0);
  g.add(sail);
  const shadow = blobShadow(1.4, 0.6, 0.38);
  shadow.position.y = -1.56;
  g.add(shadow);
  g.rotation.y = -0.4;
  g.position.x = -0.25;
  return {
    group: g,
    setInk: (v) => {
      ink = v;
      paintSail();
      sailTex.needsUpdate = true;
    },
    dispose: () => disposeGroup(g),
  };
}

function lanyard(img: Img, color = "#0b1638"): BuiltProduct {
  const g = new THREE.Group();
  const repeats = 6;
  const { c, ctx } = makeCanvas(4096, 128);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 4096, 128);
  const cell = 4096 / repeats;
  for (let i = 0; i < repeats; i++) drawContain(ctx, img, i * cell + cell * 0.25, 10, cell * 0.5, 108);
  const tex = toTexture(c);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, 1.45, -0.25),
    new THREE.Vector3(-0.42, 0.75, 0),
    new THREE.Vector3(-0.2, -0.1, 0.05),
    new THREE.Vector3(0, -0.42, 0.07),
    new THREE.Vector3(0.2, -0.1, 0.05),
    new THREE.Vector3(0.42, 0.75, 0),
    new THREE.Vector3(0.46, 1.45, -0.25),
  ]);
  const N = 400;
  const width = 0.085;
  const pts = curve.getSpacedPoints(N);
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= N; i++) {
    const p = pts[i];
    const tan = curve.getTangentAt(i / N);
    const side = new THREE.Vector3(-tan.y, tan.x, 0).normalize();
    const twist = 0.25 * Math.sin((i / N) * Math.PI * 2);
    side.applyAxisAngle(tan, twist);
    positions.push(p.x + side.x * width / 2, p.y + side.y * width / 2, p.z + side.z * width / 2);
    positions.push(p.x - side.x * width / 2, p.y - side.y * width / 2, p.z - side.z * width / 2);
    uvs.push(i / N, 1, i / N, 0);
    if (i < N) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.4, sheen: 0.7, sheenRoughness: 0.3, side: THREE.DoubleSide })));

  const metal = new THREE.MeshStandardMaterial({ color: "#c3c9d4", metalness: 0.85, roughness: 0.22 });
  const clip = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.16, 0.04, 3, 0.02), metal);
  clip.position.set(0, -0.5, 0.07);
  g.add(clip);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 12, 40), metal);
  ring.position.set(0, -0.61, 0.07);
  g.add(ring);
  const card = new THREE.Mesh(new RoundedBoxGeometry(0.72, 1.0, 0.02, 4, 0.05), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.2, clearcoat: 1, transmission: 0 }));
  card.position.set(0, -1.18, 0.06);
  g.add(card);
  const slot = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.04, 0.025, 2, 0.01), new THREE.MeshStandardMaterial({ color: "#d5dbe4" }));
  slot.position.set(0, -0.74, 0.075);
  g.add(slot);
  const shadow = blobShadow(1.3, 0.5, 0.3);
  shadow.position.y = -1.72;
  g.add(shadow);
  g.position.y = 0.12;
  g.rotation.y = -0.25;
  return { group: g, dispose: () => disposeGroup(g) };
}

function swatch(img: Img): BuiltProduct {
  const g = new THREE.Group();
  const { c, ctx } = makeCanvas(1024, 1280);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1024, 1280);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) drawCover(ctx, img, i * 512, j * 640, 512, 640);
  const W = 1.7;
  const H = 2.1;
  const geo = deform(new THREE.PlaneGeometry(W, H, 120, 140), (v) => {
    const t = (H / 2 - v.y) / H; // ۰ بالا (روی چوب)، ۱ پایین
    v.z = (0.09 * Math.sin(5.6 * v.x + 0.4) + 0.03 * Math.sin(11 * v.x)) * (0.25 + 0.75 * t);
    v.x *= 1 - 0.06 * t * Math.cos(5.6 * v.x);
  });
  const cloth = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: toTexture(c), roughness: 0.55, sheen: 0.8, sheenRoughness: 0.35, bumpMap: fabricBump(14), bumpScale: 0.5, side: THREE.DoubleSide }));
  g.add(cloth);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, W + 0.35, 24), new THREE.MeshStandardMaterial({ color: "#7a5230", roughness: 0.55 }));
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, H / 2 + 0.02, 0.04);
  g.add(rod);
  g.rotation.y = -0.25;
  return { group: g, dispose: () => disposeGroup(g) };
}

const kit: GarmentKit = { makeCanvas, toTexture, drawContain, fabricBump, blobShadow, luminance };

function wrapGarment(built: { group: THREE.Group; setInk: (v: number) => void }): BuiltProduct {
  return { group: built.group, setInk: built.setInk, dispose: () => disposeGroup(built.group) };
}

/** ساخت محصول با طرح (img می‌تواند null باشد = محصول خام) */
export function buildProduct(kind: MockKind, img: Img, opts: BuildOptions = {}): BuiltProduct {
  switch (kind) {
    case "mug":
      return mug(img, false, 1);
    case "magic-mug":
      return mug(img, true, opts.heat ?? 1);
    case "tshirt":
      return wrapGarment(inflatedTshirt(kit, img, opts.color));
    case "cushion":
      return cushion(img);
    case "tote":
      return tote(img);
    case "coaster":
      return coaster(img);
    case "runner":
      return runner(img);
    case "flag":
      return flag(img);
    case "lanyard":
      return lanyard(img, opts.color);
    case "cap":
      return wrapGarment(realCap(kit, img, opts.color));
    default:
      return swatch(img);
  }
}

/** تنظیم دوربین تا محصول کامل و با کمی فاصله در کادر بنشیند */
export function frameCamera(camera: THREE.PerspectiveCamera, object: THREE.Object3D, margin = 1.08, elevation = 0.24) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  object.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && !mesh.userData.noFrame) box.expandByObject(mesh);
  });
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const fov = (camera.fov * Math.PI) / 180;
  const dist = (sphere.radius * margin * ((object.userData.frameMargin as number | undefined) ?? 1)) / Math.sin(fov / 2);
  camera.position.set(sphere.center.x, sphere.center.y + Math.sin(elevation) * dist, sphere.center.z + Math.cos(elevation) * dist);
  camera.near = dist / 50;
  camera.far = dist * 10;
  camera.lookAt(sphere.center);
  camera.updateProjectionMatrix();
}

/** نورپردازی استودیویی مشترک (بدون دانلود HDR) */
export function studioLights(): THREE.Group {
  const g = new THREE.Group();
  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(2.6, 3.6, 4);
  const fill = new THREE.DirectionalLight("#dfe9ff", 0.7);
  fill.position.set(-3.5, 1.2, 2.5);
  const rim = new THREE.DirectionalLight("#ffffff", 1.1);
  rim.position.set(-1, 3, -4);
  g.add(key, fill, rim, new THREE.HemisphereLight("#ffffff", "#c9d3e3", 0.45));
  return g;
}
