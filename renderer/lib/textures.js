import * as THREE from 'three';

// Draws on a 2D canvas and wraps it as a texture. Planes and boxes already carry UVs (0..1).
export function canvasTexture(width, height, draw) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  draw(c.getContext('2d'), width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function checkerTexture({ size = 512, cells = 8, a = '#e8e8e8', b = '#2b2f3a' } = {}) {
  return canvasTexture(size, size, (ctx, w, h) => {
    const s = w / cells;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        ctx.fillStyle = (x + y) % 2 ? a : b;
        ctx.fillRect(x * s, y * s, s, s);
      }
    }
  });
}

export function labelTexture(text, { width = 1024, height = 256, font = 'bold 110px sans-serif', color = '#ffffff', background = 'rgba(0,0,0,0)' } = {}) {
  return canvasTexture(width, height, (ctx, w, h) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
  });
}
