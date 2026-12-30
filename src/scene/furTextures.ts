import * as THREE from 'three';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

/**
 * Generates a soft painterly grey tabby fur texture with subtle hair strokes and tabby bands.
 */
export function createTabbyFurTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512);
  if (ctx) {
    // Base warm-cool plush grey gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#7c8aa1');
    grad.addColorStop(0.5, '#94a3b8');
    grad.addColorStop(1, '#8593a8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle darker tabby bands
    ctx.fillStyle = 'rgba(71, 85, 105, 0.16)';
    for (let y = 30; y < 512; y += 74) {
      ctx.beginPath();
      ctx.ellipse(256, y, 240, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine directional fur strokes
    for (let i = 0; i < 4200; i++) {
      const x = (i * 97) % 512;
      const y = (i * 53 + Math.floor(i / 17) * 19) % 512;
      const light = i % 3 === 0;
      ctx.strokeStyle = light ? 'rgba(226, 232, 240, 0.22)' : 'rgba(51, 65, 85, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ((i % 5) - 2) * 1.4, y + 7 + (i % 5));
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Generates a subtle fur bump map so studio lighting catches velvety micro-detail.
 */
export function createFurBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) {
      const x = (i * 73) % 256;
      const y = (i * 41 + Math.floor(i / 13) * 11) % 256;
      const v = 105 + (i % 60);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ((i % 3) - 1), y + 5);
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
 * Generates a luminous Pixar-style radial emerald-to-gold cat iris texture.
 */
export function createCatIrisTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256);
  if (ctx) {
    const cx = 128;
    const cy = 128;
    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 124);
    grad.addColorStop(0, '#fef08a'); // warm golden inner ring
    grad.addColorStop(0.28, '#34d399'); // vibrant emerald
    grad.addColorStop(0.72, '#059669'); // rich green
    grad.addColorStop(1, '#064e3b'); // deep limbal ring
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Delicate radial iris fibers
    for (let a = 0; a < 72; a++) {
      const angle = (a / 72) * Math.PI * 2;
      ctx.strokeStyle = a % 2 === 0 ? 'rgba(254, 249, 195, 0.28)' : 'rgba(6, 78, 59, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 28, cy + Math.sin(angle) * 28);
      ctx.lineTo(cx + Math.cos(angle) * 116, cy + Math.sin(angle) * 116);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
