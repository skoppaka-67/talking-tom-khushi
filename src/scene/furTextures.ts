import * as THREE from 'three';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

/**
 * High-definition 1024x1024 painterly grey tabby fur texture with layered hair strands,
 * warm tabby stripes, and soft tonal variation.
 */
export function createTabbyFurTexture(): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size);
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#78869e');
    grad.addColorStop(0.45, '#96a5bc');
    grad.addColorStop(0.75, '#8998af');
    grad.addColorStop(1, '#7c8aa1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Soft mackerel tabby bands with feathered edges
    for (let y = 48; y < size; y += 116) {
      const bandGrad = ctx.createRadialGradient(size / 2, y, 20, size / 2, y, size * 0.48);
      bandGrad.addColorStop(0, 'rgba(60, 72, 92, 0.24)');
      bandGrad.addColorStop(0.6, 'rgba(71, 85, 105, 0.14)');
      bandGrad.addColorStop(1, 'rgba(71, 85, 105, 0)');
      ctx.fillStyle = bandGrad;
      ctx.beginPath();
      ctx.ellipse(size / 2, y, size * 0.48, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 14,000 layered fine fur strands (dark undercoat + mid + sunlit highlights)
    for (let i = 0; i < 14000; i++) {
      const x = (i * 197 + Math.floor(i / 29) * 13) % size;
      const y = (i * 103 + Math.floor(i / 17) * 31) % size;
      const mod = i % 5;
      ctx.strokeStyle =
        mod === 0
          ? 'rgba(241, 245, 249, 0.26)'
          : mod === 1
            ? 'rgba(203, 213, 225, 0.20)'
            : mod === 2
              ? 'rgba(51, 65, 85, 0.20)'
              : 'rgba(100, 116, 139, 0.16)';
      ctx.lineWidth = mod === 0 ? 1.1 : 1.5;
      const len = 10 + (i % 9);
      const drift = ((i % 7) - 3) * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + drift, y + len);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Crisp 512x512 fur micro-bump map so studio softbox & rim lights catch velvety hair texture.
 */
export function createFurBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 9000; i++) {
      const x = (i * 137) % size;
      const y = (i * 79 + Math.floor(i / 19) * 17) % size;
      const v = 92 + (i % 82);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ((i % 3) - 1) * 0.8, y + 8);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * High-definition 512x512 Pixar-style radial emerald-to-gold cat iris texture.
 */
export function createCatIrisTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 32, cx, cy, 248);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.24, '#6ee7b7');
    grad.addColorStop(0.55, '#10b981');
    grad.addColorStop(0.84, '#047857');
    grad.addColorStop(1, '#022c22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine iris crypts & golden sunburst fibers
    for (let a = 0; a < 144; a++) {
      const angle = (a / 144) * Math.PI * 2;
      ctx.strokeStyle =
        a % 3 === 0
          ? 'rgba(254, 249, 195, 0.34)'
          : a % 2 === 0
            ? 'rgba(167, 243, 208, 0.24)'
            : 'rgba(6, 78, 59, 0.28)';
      ctx.lineWidth = a % 3 === 0 ? 2.5 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 48, cy + Math.sin(angle) * 48);
      ctx.lineTo(cx + Math.cos(angle) * (210 + (a % 5) * 6), cy + Math.sin(angle) * (210 + (a % 5) * 6));
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
