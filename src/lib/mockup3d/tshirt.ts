// تیشرت واقعی به روش «سیلوئت پف‌داده»: الگوی دقیق یک تیشرت (یقه گرد، شانه شیب‌دار، آستین مورب،
// زیربغل، لبه پایین خمیده) رسم می‌شود و از روی میدان فاصله تا لبه، حجم نرم پارچه ساخته می‌شود؛
// همان نمایی که در عکاسی «مانکن نامرئی» دیده می‌شود. از یقه، داخل پشت لباس و برچسب پیداست.

import * as THREE from "three";
import type { GarmentKit } from "./garments";

type Img = HTMLImageElement | null;

/** مختصات الگو در بوم ۱۰۰۰×۱۰۰۰ (y رو به پایین)؛ نیمه چپ، نیمه راست قرینه است */
function outline(p: Path2D, frontNeck: boolean) {
  const neckY = frontNeck ? 176 : 122;
  p.moveTo(408, 96);
  // سرشانه چپ با شیب طبیعی
  p.quadraticCurveTo(350, 104, 288, 124);
  // لبه بالای آستین
  p.quadraticCurveTo(205, 160, 126, 300);
  // سرآستین (مورب)
  p.lineTo(212, 352);
  // زیر آستین تا زیربغل
  p.quadraticCurveTo(228, 336, 244, 322);
  // پهلو با کمی تنگ‌شدن در کمر
  p.bezierCurveTo(240, 480, 236, 640, 248, 902);
  // لبه پایین کمی خمیده
  p.quadraticCurveTo(500, 922, 752, 902);
  // پهلو راست
  p.bezierCurveTo(764, 640, 760, 480, 756, 322);
  p.quadraticCurveTo(772, 336, 788, 352);
  p.lineTo(874, 300);
  p.quadraticCurveTo(795, 160, 712, 124);
  p.quadraticCurveTo(650, 104, 592, 96);
  // یقه
  p.bezierCurveTo(572, neckY - 2, 428, neckY - 2, 408, 96);
  p.closePath();
}

function shirtPath(frontNeck: boolean) {
  const p = new Path2D();
  outline(p, frontNeck);
  return p;
}

/** میدان فاصله تا لبه (واحد: پیکسل شبکه) با چمفر دوگذره */
function distanceField(mask: Uint8ClampedArray, n: number) {
  const INF = 1e9;
  const d = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) d[i] = mask[i * 4 + 3] > 127 ? INF : 0;
  const D1 = 1;
  const D2 = Math.SQRT2;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      if (d[i] === 0) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + D1);
      if (y > 0) v = Math.min(v, d[i - n] + D1);
      if (x > 0 && y > 0) v = Math.min(v, d[i - n - 1] + D2);
      if (x < n - 1 && y > 0) v = Math.min(v, d[i - n + 1] + D2);
      if (x === 0 || y === 0 || x === n - 1) v = Math.min(v, 1);
      d[i] = v;
    }
  }
  for (let y = n - 1; y >= 0; y--) {
    for (let x = n - 1; x >= 0; x--) {
      const i = y * n + x;
      if (d[i] === 0) continue;
      let v = d[i];
      if (x < n - 1) v = Math.min(v, d[i + 1] + D1);
      if (y < n - 1) v = Math.min(v, d[i + n] + D1);
      if (x < n - 1 && y < n - 1) v = Math.min(v, d[i + n + 1] + D2);
      if (x > 0 && y < n - 1) v = Math.min(v, d[i + n - 1] + D2);
      d[i] = v;
    }
  }
  return d;
}

function sampler(d: Float32Array, n: number) {
  return (u: number, v: number) => {
    // u,v در [0,1]؛ v=0 بالای بوم
    const x = Math.min(n - 1.001, Math.max(0, u * (n - 1)));
    const y = Math.min(n - 1.001, Math.max(0, v * (n - 1)));
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const a = d[y0 * n + x0];
    const b = d[y0 * n + x0 + 1];
    const c = d[(y0 + 1) * n + x0];
    const e = d[(y0 + 1) * n + x0 + 1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + e * fx) * fy;
  };
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export function inflatedTshirt(kit: GarmentKit, img: Img, color = "#f7f7f5") {
  const g = new THREE.Group();
  const dark = kit.luminance(color) < 0.45;
  const base = new THREE.Color(color);
  const N = 384; // دقت میدان فاصله
  const WORLD = 2; // بوم ۱۰۰۰ پیکسل = ۲ واحد
  const pxWorld = WORLD / N;

  const field = (front: boolean) => {
    const { ctx } = kit.makeCanvas(N, N);
    ctx.scale(N / 1000, N / 1000);
    ctx.fillStyle = "#000";
    ctx.fill(shirtPath(front));
    return sampler(distanceField(ctx.getImageData(0, 0, N, N).data, N), N);
  };
  const dFront = field(true);
  const dBack = field(false);

  /* ---------- بافت جلو ---------- */
  const S = 2048;
  const k = S / 1000;
  const { c: fc, ctx: f } = kit.makeCanvas(S, S);
  // سایه نرم لبه‌ها (عمق پارچه) از روی میدان فاصله
  const edgeShade = (sample: (u: number, v: number) => number, strength: number) => {
    const { c, ctx } = kit.makeCanvas(256, 256);
    const im = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const dd = sample(x / 255, y / 255) * pxWorld;
        const a = dd > 0 ? (1 - smooth(0, 0.11, dd)) * strength : 0;
        const i = (y * 256 + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 0;
        im.data[i + 3] = a * 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    return c;
  };
  let ink = 1;
  const frontShade = edgeShade(dFront, 0.2);
  const paintFront = () => {
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, S, S);
    f.save();
    f.scale(k, k);
    const path = shirtPath(true);
    f.fillStyle = color;
    f.fill(path);
    f.clip(path);
    // دوخت سرآستین‌ها و لبه پایین (دو ردیف)
    f.strokeStyle = dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.16)";
    f.lineWidth = 1.6;
    f.setLineDash([6, 5]);
    const hem = (x1: number, y1: number, x2: number, y2: number) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const nx = -(y2 - y1) / len;
      const ny = (x2 - x1) / len;
      for (const off of [-14, -22]) {
        f.beginPath();
        f.moveTo(x1 + nx * off, y1 + ny * off);
        f.lineTo(x2 + nx * off, y2 + ny * off);
        f.stroke();
      }
    };
    hem(126, 300, 212, 352);
    hem(788, 352, 874, 300);
    for (const off of [16, 26]) {
      f.beginPath();
      f.moveTo(248, 902 - off);
      f.quadraticCurveTo(500, 922 - off, 752, 902 - off);
      f.stroke();
    }
    f.setLineDash([]);
    // درز سرشانه
    f.strokeStyle = dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.09)";
    f.lineWidth = 2;
    f.beginPath();
    f.moveTo(410, 104);
    f.quadraticCurveTo(350, 112, 292, 132);
    f.moveTo(590, 104);
    f.quadraticCurveTo(650, 112, 708, 132);
    f.stroke();
    // طرح سینه (حدود ۳۰ × ۳۵ سانتی‌متر)
    if (img && ink > 0) {
      f.globalAlpha = ink;
      f.globalCompositeOperation = dark ? "source-over" : "multiply";
      kit.drawContain(f, img, 500 - 165, 228, 330, 360);
      f.globalCompositeOperation = "source-over";
      f.globalAlpha = 1;
    }
    f.restore();
    // سایه لبه روی کل لباس
    f.save();
    f.globalCompositeOperation = "source-atop";
    f.imageSmoothingQuality = "high";
    f.drawImage(frontShade, 0, 0, S, S);
    f.restore();
  };
  paintFront();
  const frontTex = kit.toTexture(fc);

  /* ---------- بافت پشت (داخل لباس از یقه دیده می‌شود) ---------- */
  const { c: bc, ctx: b } = kit.makeCanvas(1024, 1024);
  b.scale(1024 / 1000, 1024 / 1000);
  const inner = base.clone().multiplyScalar(dark ? 0.85 : 0.72);
  b.fillStyle = `#${inner.getHexString()}`;
  b.fill(shirtPath(false));
  // برچسب داخل یقه پشت
  b.fillStyle = "#0b1638";
  b.fillRect(474, 128, 52, 30);
  b.fillStyle = "#00aeef";
  b.fillRect(480, 140, 40, 4);
  const backTex = kit.toTexture(bc);

  /* ---------- هندسه ---------- */
  const RES = 240;
  const geo = (sample: (u: number, v: number) => number, sign: number, puff: number) => {
    const gg = new THREE.PlaneGeometry(WORLD, WORLD, RES, RES);
    const pos = gg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / WORLD + 0.5;
      const v = 0.5 - y / WORLD;
      const dd = Math.max(0, sample(u, v) * pxWorld);
      // لبه گرد (مقطع دایره‌ای) + برآمدگی کلی سینه و شکم
      const edge = 0.075 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, dd / 0.075), 2)));
      const torso = Math.abs(x) < 0.5 ? 1 - Math.pow(x / 0.5, 2) : 0;
      const bodyBulge = 0.11 * torso * smooth(0.04, 0.24, dd) * smooth(-0.95, -0.55, y) * (1 - smooth(0.5, 0.78, y));
      // چین‌ها: آویز مورب از زیربغل و موج ملایم پایین لباس
      const drape =
        0.012 * Math.sin(10 * x + 5.5 * y) * smooth(0.08, 0.2, dd) * (1 - smooth(-0.2, 0.3, y)) +
        0.008 * Math.sin(23 * x - 3 * y) * smooth(0.1, 0.3, dd) * (1 - smooth(-0.7, -0.4, y)) +
        -0.018 * Math.exp(-Math.pow((Math.abs(x) - 0.42 + (y - 0.3) * 0.35) / 0.05, 2)) * smooth(0.0, 0.42, y) * (1 - smooth(0.42, 0.55, y));
      pos.setZ(i, sign * (edge + (bodyBulge + drape) * puff));
    }
    pos.needsUpdate = true;
    gg.computeVertexNormals();
    return gg;
  };

  const bump = kit.fabricBump(34);
  const front = new THREE.Mesh(
    geo(dFront, 1, 1),
    new THREE.MeshStandardMaterial({ map: frontTex, alphaTest: 0.5, roughness: 0.96, bumpMap: bump, bumpScale: 1.1, side: THREE.DoubleSide }),
  );
  const back = new THREE.Mesh(
    geo(dBack, -1, 0.65),
    new THREE.MeshStandardMaterial({ map: backTex, alphaTest: 0.5, roughness: 0.97, bumpMap: bump, bumpScale: 1.1, side: THREE.DoubleSide }),
  );
  back.position.z = -0.004;
  g.add(back, front);

  // یقه کشی (ریب) روی لبه یقه جلو و پشت
  const toWorld = (px: number, py: number, z: number) => new THREE.Vector3((px - 500) / 500, (500 - py) / 500, z);
  const neckCurve = (front: boolean) => {
    const y = front ? 176 : 122;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      // همان منحنی بزیه یقه
      const x = (1 - t) ** 3 * 592 + 3 * (1 - t) ** 2 * t * 572 + 3 * (1 - t) * t * t * 428 + t ** 3 * 408;
      const yy = (1 - t) ** 3 * 96 + 3 * (1 - t) ** 2 * t * (y - 2) + 3 * (1 - t) * t * t * (y - 2) + t ** 3 * 96;
      pts.push(toWorld(x, yy, front ? 0.012 : -0.03));
    }
    return new THREE.CatmullRomCurve3(pts);
  };
  const ribMat = new THREE.MeshStandardMaterial({ color: base.clone().multiplyScalar(dark ? 1.08 : 0.93), roughness: 0.92, bumpMap: kit.fabricBump(60), bumpScale: 1.6 });
  for (const fr of [true, false]) {
    const rib = new THREE.Mesh(new THREE.TubeGeometry(neckCurve(fr), 120, 0.026, 10, false), ribMat);
    rib.scale.z = 0.55;
    g.add(rib);
  }

  const shadow = kit.blobShadow(2.0, 0.7, 0.32);
  shadow.position.y = -0.92;
  g.add(shadow);
  g.rotation.y = -0.22;
  g.userData.frameMargin = 0.78;
  return {
    group: g,
    setInk: (v: number) => {
      ink = v;
      paintFront();
      frontTex.needsUpdate = true;
    },
  };
}
