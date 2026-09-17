// frontend/src/utils/maskRenderer.ts
// High performance real-time face mask rendering engine

export type MaskType = 'none' | 'blur' | 'pixelate' | 'cyber' | 'masquerade' | 'sunglasses';

export interface MaskConfig {
  type: MaskType;
  intensity?: number;
}

export interface Landmark {
  x: number;
  y: number;
  z?: number;
}

/**
 * Renders the active mask filter on top of the given canvas context
 */
export const renderFaceMask = (
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  landmarks: Landmark[] | null | undefined,
  maskType: MaskType,
  width: number,
  height: number
) => {
  if (maskType === 'none' || !landmarks || landmarks.length === 0) {
    return;
  }

  try {
    // Calculate face bounding box and key anchor points
    let minX = 1, minY = 1, maxX = 0, maxY = 0;
    for (let i = 0; i < landmarks.length; i++) {
      const p = landmarks[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    // Generous safety margin padding for privacy filters (30% padding guarantees head shake coverage)
    const padFactor = maskType === 'blur' || maskType === 'pixelate' ? 0.30 : 0.16;
    const padX = (maxX - minX) * padFactor;
    const padY = (maxY - minY) * padFactor;
    const boxX = Math.max(0, (minX - padX) * width);
    const boxY = Math.max(0, (minY - padY) * height);
    const boxW = Math.max(1, Math.min(width - boxX, (maxX - minX + padX * 2) * width));
    const boxH = Math.max(1, Math.min(height - boxY, (maxY - minY + padY * 2) * height));

    switch (maskType) {
      case 'blur':
        renderFaceBlur(ctx, video, boxX, boxY, boxW, boxH);
        break;

      case 'pixelate':
        renderPixelate(ctx, boxX, boxY, boxW, boxH);
        break;

      case 'cyber':
        renderCyberVisor(ctx, landmarks, width, height);
        break;

      case 'masquerade':
        renderMasquerade(ctx, landmarks, width, height);
        break;

      case 'sunglasses':
        renderSunglassesAndMustache(ctx, landmarks, width, height);
        break;
    }
  } catch (err) {
    console.warn("Error in renderFaceMask:", err);
  }
};

/**
 * Smooth Privacy Blur (Heavy 28px blur with zero edge leakage)
 */
export function renderFaceBlur(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (w <= 1 || h <= 1 || !video || video.readyState < 2 || video.videoWidth === 0) return;
  try {
    ctx.save();
    ctx.beginPath();
    // Rounded face oval covering full head
    ctx.ellipse(x + w / 2, y + h / 2, Math.max(1, w / 2), Math.max(1, h / 2), 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = 'blur(28px)';
    ctx.drawImage(video, x, y, w, h, x, y, w, h);
    ctx.restore();
  } catch (e) {
    // Avoid crashing on drawImage
  }
}

/**
 * 8-Bit Retro Mosaic / Censor Pixelation
 */
function renderPixelate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (w <= 0 || h <= 0) return;
  
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.clip();

  const pixelSize = 14;
  const tempW = Math.max(1, Math.floor(w / pixelSize));
  const tempH = Math.max(1, Math.floor(h / pixelSize));

  // Downsample to temporary canvas memory
  const offCanvas = document.createElement('canvas');
  offCanvas.width = tempW;
  offCanvas.height = tempH;
  const offCtx = offCanvas.getContext('2d');
  
  if (offCtx) {
    offCtx.drawImage(ctx.canvas, x, y, w, h, 0, 0, tempW, tempH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(offCanvas, 0, 0, tempW, tempH, x, y, w, h);
    ctx.imageSmoothingEnabled = true;
  }
  ctx.restore();
}

/**
 * Cyberpunk Glowing Neon Visor
 */
function renderCyberVisor(
  ctx: CanvasRenderingContext2D,
  lm: Landmark[],
  w: number,
  h: number
) {
  // Landmarks: 127/234 (left temple), 356/454 (right temple), 6 (nose bridge), 168 (glabella)
  const leftTemple = lm[234] || lm[127];
  const rightTemple = lm[454] || lm[356];
  const bridge = lm[168] || lm[6];

  if (!leftTemple || !rightTemple || !bridge) return;

  const lx = leftTemple.x * w;
  const ly = leftTemple.y * h;
  const rx = rightTemple.x * w;
  const ry = rightTemple.y * h;
  const mx = bridge.x * w;
  const my = bridge.y * h;

  const angle = Math.atan2(ry - ly, rx - lx);
  const visorW = Math.hypot(rx - lx, ry - ly) * 1.15;
  const visorH = Math.max(34, (lm[152].y - lm[10].y) * h * 0.18);

  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(angle);

  // Visor body
  const grad = ctx.createLinearGradient(-visorW / 2, 0, visorW / 2, 0);
  grad.addColorStop(0, 'rgba(0, 240, 255, 0.85)');
  grad.addColorStop(0.5, 'rgba(255, 0, 128, 0.9)');
  grad.addColorStop(1, 'rgba(0, 240, 255, 0.85)');

  ctx.fillStyle = grad;
  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 18;

  // Draw sleek polygonal visor shape
  ctx.beginPath();
  ctx.moveTo(-visorW / 2, -visorH / 2);
  ctx.lineTo(visorW / 2, -visorH / 2);
  ctx.lineTo(visorW / 2 - 10, visorH / 2);
  ctx.lineTo(-visorW / 2 + 10, visorH / 2);
  ctx.closePath();
  ctx.fill();

  // Glowing center beam
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-visorW / 2 + 15, 0);
  ctx.lineTo(visorW / 2 - 15, 0);
  ctx.stroke();

  // Futuristic HUD markings
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('• REC [SECURE]', -visorW / 2 + 25, -visorH / 2 + 14);

  ctx.restore();
}

/**
 * Venetian Masquerade / Carnival Mask
 */
function renderMasquerade(
  ctx: CanvasRenderingContext2D,
  lm: Landmark[],
  w: number,
  h: number
) {
  const leftEye = lm[33];
  const rightEye = lm[263];
  const noseBridge = lm[168] || lm[6];
  const leftTemple = lm[234];
  const rightTemple = lm[454];

  if (!leftEye || !rightEye || !noseBridge || !leftTemple || !rightTemple) return;

  const lx = leftTemple.x * w;
  const ly = leftTemple.y * h;
  const rx = rightTemple.x * w;
  const ry = rightTemple.y * h;
  const mx = noseBridge.x * w;
  const my = noseBridge.y * h;

  const angle = Math.atan2(ry - ly, rx - lx);
  const maskW = Math.hypot(rx - lx, ry - ly) * 1.2;
  const maskH = Math.max(50, (lm[152].y - lm[10].y) * h * 0.32);

  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(angle);

  // Mask Base Shape
  ctx.fillStyle = '#111827';
  ctx.strokeStyle = '#d97706'; // Gold accent
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(217, 119, 6, 0.4)';
  ctx.shadowBlur = 12;

  // Mask winged silhouette
  ctx.beginPath();
  ctx.moveTo(-maskW / 2, -maskH * 0.4);
  // Upper left wing
  ctx.bezierCurveTo(-maskW * 0.4, -maskH * 0.9, -maskW * 0.15, -maskH * 0.7, 0, -maskH * 0.3);
  // Upper right wing
  ctx.bezierCurveTo(maskW * 0.15, -maskH * 0.7, maskW * 0.4, -maskH * 0.9, maskW / 2, -maskH * 0.4);
  // Outer right
  ctx.bezierCurveTo(maskW * 0.45, maskH * 0.2, maskW * 0.3, maskH * 0.6, maskW * 0.15, maskH * 0.45);
  // Center dip
  ctx.bezierCurveTo(maskW * 0.05, maskH * 0.3, -maskW * 0.05, maskH * 0.3, -maskW * 0.15, maskH * 0.45);
  // Outer left
  ctx.bezierCurveTo(-maskW * 0.3, maskH * 0.6, -maskW * 0.45, maskH * 0.2, -maskW / 2, -maskH * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye Holes
  ctx.globalCompositeOperation = 'destination-out';
  const eyeDistance = Math.hypot((rightEye.x - leftEye.x) * w, (rightEye.y - leftEye.y) * h);
  const eyeW = eyeDistance * 0.38;
  const eyeH = eyeW * 0.55;

  // Left eye cutout
  ctx.beginPath();
  ctx.ellipse(-eyeDistance / 2, 0, eyeW, eyeH, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Right eye cutout
  ctx.beginPath();
  ctx.ellipse(eyeDistance / 2, 0, eyeW, eyeH, 0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Cool Sunglasses & Mustache
 */
function renderSunglassesAndMustache(
  ctx: CanvasRenderingContext2D,
  lm: Landmark[],
  w: number,
  h: number
) {
  const leftEye = lm[33];
  const rightEye = lm[263];
  const noseTip = lm[4] || lm[1];
  const upperLip = lm[13] || lm[0];

  if (!leftEye || !rightEye || !noseTip) return;

  const lx = leftEye.x * w;
  const ly = leftEye.y * h;
  const rx = rightEye.x * w;
  const ry = rightEye.y * h;
  const angle = Math.atan2(ry - ly, rx - lx);
  const eyeDist = Math.hypot(rx - lx, ry - ly);

  const cx = (lx + rx) / 2;
  const cy = (ly + ry) / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Sunglasses frames
  const lensW = eyeDist * 0.55;
  const lensH = lensW * 0.72;
  const offset = eyeDist * 0.45;

  // Dark tinted lenses
  ctx.fillStyle = '#18181b';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;

  // Left lens
  ctx.beginPath();
  ctx.roundRect(-offset - lensW / 2, -lensH / 2, lensW, lensH, 8);
  ctx.fill();
  ctx.stroke();

  // Right lens
  ctx.beginPath();
  ctx.roundRect(offset - lensW / 2, -lensH / 2, lensW, lensH, 8);
  ctx.fill();
  ctx.stroke();

  // Bridge connecting lenses
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-offset + lensW / 2, -lensH / 6);
  ctx.lineTo(offset - lensW / 2, -lensH / 6);
  ctx.stroke();

  // Lens reflection glares
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-offset - lensW / 4, -lensH / 3);
  ctx.lineTo(-offset + lensW / 4, lensH / 3);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(offset - lensW / 4, -lensH / 3);
  ctx.lineTo(offset + lensW / 4, lensH / 3);
  ctx.stroke();

  ctx.restore();

  // Mustache
  if (upperLip) {
    const mx = noseTip.x * w;
    const my = (noseTip.y * h + upperLip.y * h) / 2;
    const stacheW = eyeDist * 0.75;
    const stacheH = stacheW * 0.35;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(angle);

    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(0, -stacheH * 0.2);
    // Left curl
    ctx.bezierCurveTo(-stacheW * 0.3, -stacheH * 0.6, -stacheW * 0.5, stacheH * 0.1, -stacheW * 0.5, stacheH * 0.4);
    ctx.bezierCurveTo(-stacheW * 0.4, stacheH * 0.9, -stacheW * 0.2, stacheH * 0.4, 0, stacheH * 0.2);
    // Right curl
    ctx.bezierCurveTo(stacheW * 0.2, stacheH * 0.4, stacheW * 0.4, stacheH * 0.9, stacheW * 0.5, stacheH * 0.4);
    ctx.bezierCurveTo(stacheW * 0.5, stacheH * 0.1, stacheW * 0.3, -stacheH * 0.6, 0, -stacheH * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
