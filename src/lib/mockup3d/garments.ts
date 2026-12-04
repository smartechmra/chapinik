// پوشاک واقعی سه‌بعدی: تیشرت (سبک «مانکن نامرئی» عکاسی محصول) و کلاه نقاب‌دار شش‌ترک ساختاری.

import * as THREE from "three";

type Img = HTMLImageElement | null;

export interface GarmentKit {
  makeCanvas: (w: number, h: number) => { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D };
  toTexture: (c: HTMLCanvasElement) => THREE.CanvasTexture;
  drawContain: (ctx: CanvasRenderingContext2D, img: Img, x: number, y: number, w: number, h: number) => void;
  fabricBump: (repeat: number) => THREE.Texture;
  blobShadow: (w: number, d: number, o?: number) => THREE.Mesh;
  luminance: (hex: string) => number;
}

/** شبکه پارامتری (u دور، v ارتفاع) با UV؛ ستون آخر برای درز UV تکرار می‌شود */
function grid(nu: number, nv: number, fn: (u: number, v: number) => [number, number, number]) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      pos.push(...fn(u, v));
      uv.push(u, v);
    }
  }
  const row = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * row + i;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}


/* ------------------------------------------------------------------ */
/* کلاه نقاب‌دار                                                        */
/* ------------------------------------------------------------------ */

export function realCap(kit: GarmentKit, img: Img, color = "#1e2a4a") {
  const g = new THREE.Group();
  const W = 2048;
  const H = 1024;
  const { c, ctx } = kit.makeCanvas(W, H);
  const light = kit.luminance(color) > 0.55;
  const stitch = light ? "rgba(0,0,0,.28)" : "rgba(255,255,255,.22)";
  // درزها در ۳۰°+k×۶۰° تا پنل جلو یکپارچه و مناسب چاپ باشد
  const seams = [30, 90, 150, 210, 270, 330].map((d) => d / 360);
  let ink = 1;
  const paint = () => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
    for (const s of seams) {
      const x = ((s + 0.5) % 1) * W;
      ctx.strokeStyle = "rgba(0,0,0,.35)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
      ctx.strokeStyle = stitch;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      for (const off of [-12, 12]) {
        ctx.beginPath();
        ctx.moveTo(x + off, 40);
        ctx.lineTo(x + off, H);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // سوراخ هواکش روی هر پنل
      const ex = (((s + 1 / 12 + 0.5) % 1) * W);
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.beginPath();
      ctx.arc(ex, 300, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = stitch;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, 300, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    // دوخت نوار پایین
    ctx.strokeStyle = stitch;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(0, H - 26);
    ctx.lineTo(W, H - 26);
    ctx.stroke();
    ctx.setLineDash([]);
    if (img && ink > 0) {
      ctx.globalAlpha = ink;
      kit.drawContain(ctx, img, W * 0.5 - 200, 470, 400, 400);
      ctx.globalAlpha = 1;
    }
  };
  paint();
  const tex = kit.toTexture(c);
  const fabric = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.93, bumpMap: kit.fabricBump(30), bumpScale: 1.2, side: THREE.DoubleSide });

  // تاج: جلو بلندتر و صاف‌تر (پنل ساختاری)، پشت کوتاه‌تر
  const RX = 0.76;
  const RZ = 0.84;
  const crown = grid(240, 80, (u, v) => {
    const th = (u - 0.5) * Math.PI * 2; // ۰ = جلو
    const phi = v * (Math.PI / 2); // ۰ = بالا، π/2 = لبه پایین
    const front = Math.max(0, Math.cos(th));
    const hgt = 0.6 + 0.12 * front;
    let r = Math.pow(Math.sin(phi), 0.78 - 0.18 * front);
    // شیار درزها
    for (const s of seams) {
      let d = Math.abs(u - ((s + 0.5) % 1));
      d = Math.min(d, 1 - d);
      r *= 1 - 0.018 * Math.exp(-Math.pow(d / 0.006, 2)) * Math.sin(phi);
    }
    const y = hgt * Math.pow(Math.cos(phi), 1.05);
    return [RX * r * Math.sin(th), y, RZ * r * Math.cos(th)];
  });
  // UV: v بالا=۰ → بوم بالا؛ flipY را با برعکس‌کردن v جبران کن
  const uvAttr = crown.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uvAttr.count; i++) uvAttr.setY(i, 1 - uvAttr.getY(i));
  g.add(new THREE.Mesh(crown, fabric));

  const button = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.85, bumpMap: kit.fabricBump(10), bumpScale: 1 }));
  button.scale.y = 0.55;
  button.position.y = 0.665;
  g.add(button);

  // نوار عرق‌گیر داخلی
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 96, 1, true), new THREE.MeshStandardMaterial({ color: "#2b2f38", roughness: 0.8, side: THREE.DoubleSide }));
  band.scale.set(RX * 0.985, 1, RZ * 0.985);
  band.position.y = 0.04;
  g.add(band);

  // نقاب با ضخامت و دوخت‌های موازی
  const span = Math.PI * 0.42;
  const brimPoint = (s: number, t: number, lift: number): [number, number, number] => {
    const a = -span + s * span * 2;
    const rin = 1 / Math.sqrt(Math.pow(Math.sin(a) / RX, 2) + Math.pow(Math.cos(a) / RZ, 2)) - 0.01;
    const reach = 0.66 * Math.pow(Math.cos((a / span) * (Math.PI / 2)), 0.7);
    const r = rin + reach * t;
    const curve = Math.pow(Math.sin(a) / Math.sin(span), 2);
    const y = 0.02 - 0.24 * curve * (0.35 + 0.65 * t) - 0.12 * t * t + lift;
    return [r * Math.sin(a), y, r * Math.cos(a)];
  };
  const { c: bc, ctx: bctx } = kit.makeCanvas(1024, 256);
  bctx.fillStyle = color;
  bctx.fillRect(0, 0, 1024, 256);
  bctx.strokeStyle = stitch;
  bctx.lineWidth = 2;
  bctx.setLineDash([7, 7]);
  for (let i = 1; i <= 7; i++) {
    const y = 256 * (0.18 + i * 0.1);
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(1024, y);
    bctx.stroke();
  }
  const brimMat = new THREE.MeshStandardMaterial({ map: kit.toTexture(bc), roughness: 0.9, bumpMap: kit.fabricBump(18), bumpScale: 1, side: THREE.DoubleSide });
  const underMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.8), roughness: 0.95, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(grid(120, 16, (s, t) => brimPoint(s, t, 0.018)), brimMat));
  g.add(new THREE.Mesh(grid(120, 16, (s, t) => brimPoint(s, t, -0.018)), underMat));
  g.add(new THREE.Mesh(grid(120, 2, (s, t) => brimPoint(s, 1, 0.018 - t * 0.036)), underMat));

  const shadow = kit.blobShadow(2.2, 2.0, 0.42);
  shadow.position.y = -0.1;
  g.add(shadow);
  g.rotation.set(0.2, -0.42, 0);
  g.position.y = -0.2;
  g.userData.frameMargin = 0.9;
  return {
    group: g,
    setInk: (v: number) => {
      ink = v;
      paint();
      tex.needsUpdate = true;
    },
  };
}
