import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

/** Warm honey-oak hardwood plank floor texture */
export function createWoodFloorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (ctx) {
    ctx.fillStyle = '#e7c28b';
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      const y = row * plankH;
      const tone = ['#e9c58e', '#dfb67c', '#eccb98', '#d9ae72'][row % 4];
      ctx.fillStyle = tone;
      ctx.fillRect(0, y, 512, plankH);

      // Subtle wood grain lines
      for (let g = 0; g < 18; g++) {
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(146, 94, 42, 0.08)' : 'rgba(255, 245, 220, 0.1)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y + 4 + g * 3.2);
        ctx.bezierCurveTo(170, y + g * 3.2 + 2, 340, y + g * 3.2 - 2, 512, y + 4 + g * 3.2);
        ctx.stroke();
      }

      // Plank seams
      ctx.strokeStyle = 'rgba(120, 74, 30, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();

      const jointX = ((row * 173 + 90) % 420) + 40;
      ctx.beginPath();
      ctx.moveTo(jointX, y);
      ctx.lineTo(jointX, y + plankH);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = 8;
  return tex;
}

/** Cheerful pastel striped nursery wallpaper */
export function createWallpaperTexture(baseHex: string, stripeHex: string, dotHex?: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = stripeHex;
    for (let x = 0; x < 512; x += 64) {
      ctx.fillRect(x, 0, 28, 512);
    }

    if (dotHex) {
      ctx.fillStyle = dotHex;
      for (let y = 32; y < 512; y += 64) {
        for (let x = 16; x < 512; x += 64) {
          ctx.beginPath();
          ctx.arc(x + ((y / 64) % 2) * 32, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

/** Glossy ceramic tile texture for Kitchen / Bathroom */
export function createTileTexture(colorA: string, colorB: string, grout = '#cbd5e1', cells = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (ctx) {
    const step = 512 / cells;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? colorA : colorB;
        ctx.fillRect(c * step, r * step, step, step);
        ctx.strokeStyle = grout;
        ctx.lineWidth = 4;
        ctx.strokeRect(c * step, r * step, step, step);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = 8;
  return tex;
}
