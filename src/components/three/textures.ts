import * as THREE from 'three';

export function createBadgeCardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 352;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Crisp matte white card base
    ctx.fillStyle = '#F1F4F7';
    ctx.fillRect(0, 0, 512, 352);

    // Bold Campus Blue header band
    ctx.fillStyle = '#1D52A6';
    ctx.fillRect(0, 0, 512, 92);

    // Neutral photo placeholder box (zero personal data)
    ctx.fillStyle = '#C7D1DC';
    ctx.fillRect(36, 130, 118, 170);

    // Three crisp dark graphic bars
    ctx.fillStyle = '#152230';
    ctx.fillRect(190, 152, 232, 22);
    ctx.fillRect(190, 206, 198, 22);
    ctx.fillRect(190, 260, 156, 22);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export function createNotebookLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Clean off-white paper label
    ctx.fillStyle = '#EBEEE9';
    ctx.fillRect(0, 0, 512, 256);

    // Two bold minimalist charcoal bars
    ctx.fillStyle = '#17212B';
    ctx.fillRect(88, 92, 316, 24);
    ctx.fillRect(88, 146, 224, 24);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
    grad.addColorStop(0, 'rgba(23, 33, 43, 0.24)');
    grad.addColorStop(0.55, 'rgba(23, 33, 43, 0.12)');
    grad.addColorStop(1, 'rgba(23, 33, 43, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
