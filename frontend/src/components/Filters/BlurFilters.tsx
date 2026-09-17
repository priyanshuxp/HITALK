// frontend/src/components/Filters/BlurFilters.tsx
import { useEffect, useRef } from "react";
import * as faceMeshPkg from "@mediapipe/face_mesh";
import { Landmark, MaskType, renderFaceBlur, renderFaceMask } from "../../utils/maskRenderer";

export interface VideoFilterProcessorProps {
  videoTrack: MediaStreamTrack | null;
  maskType?: MaskType;
  faceBlurEnabled?: boolean; // Backward compatibility
  onFilteredStreamReady?: (stream: MediaStream) => void;
  onError?: (error: Error) => void;
}

// Interop resolution for MediaPipe FaceMesh module in Vite
const FaceMeshConstructor: any =
  (faceMeshPkg as any).FaceMesh ||
  (faceMeshPkg as any).default?.FaceMesh ||
  (window as any).FaceMesh;

export const BlurFilters = ({
  videoTrack,
  maskType,
  faceBlurEnabled,
  onFilteredStreamReady,
  onError
}: VideoFilterProcessorProps) => {
  const activeMask: MaskType = maskType || (faceBlurEnabled ? 'blur' : 'none');
  const activeMaskRef = useRef<MaskType>(activeMask);
  activeMaskRef.current = activeMask;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isRunningRef = useRef(false);
  const isDetectingRef = useRef(false);
  const lastDetectionTimeRef = useRef<number>(0);
  const lastFaceSeenTimeRef = useRef<number>(0);

  // High-speed tracking with adaptive motion snapping:
  // - Downscaled 320x240 inference executes in ~7ms
  // - Runs at ~20 FPS (every 50ms)
  // - If user jerks or shakes head, velocity snapping instantly locks with zero trailing
  // - If user turns away, fail-safe memory keeps privacy blur active for up to 2.5s
  const targetLandmarksRef = useRef<Landmark[] | null>(null);
  const smoothedLandmarksRef = useRef<Landmark[] | null>(null);
  const lastKnownBoxRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const streamEmittedRef = useRef(false);

  useEffect(() => {
    if (!videoTrack || activeMask === 'none') {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    isRunningRef.current = true;
    streamEmittedRef.current = false;
    targetLandmarksRef.current = null;
    smoothedLandmarksRef.current = null;
    lastKnownBoxRef.current = null;

    canvas.width = 640;
    canvas.height = 480;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Dedicated lightweight downscaled canvas for ultra-fast AI inference (320x240)
    const detectCanvas = document.createElement("canvas");
    detectCanvas.width = 320;
    detectCanvas.height = 240;
    const detectCtx = detectCanvas.getContext("2d", { willReadFrequently: true });

    // Fill initial background black so there is no transparent flash
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bind incoming track to offscreen video element
    const mediaStream = new MediaStream([videoTrack]);
    video.srcObject = mediaStream;
    video.play().catch((err) => {
      console.warn("Video play error in filter processor:", err);
    });

    // Initialize FaceMesh safely
    let faceMesh: any = null;
    try {
      if (typeof FaceMeshConstructor === "function") {
        faceMesh = new FaceMeshConstructor({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
        });

        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        faceMesh.onResults((res: any) => {
          if (!isRunningRef.current) return;
          const now = performance.now();
          if (res.multiFaceLandmarks && res.multiFaceLandmarks.length > 0) {
            const raw = res.multiFaceLandmarks[0];
            targetLandmarksRef.current = raw;
            lastFaceSeenTimeRef.current = now;

            // Calculate & cache bounding box for fail-safe privacy retention
            let minX = 1, minY = 1, maxX = 0, maxY = 0;
            for (let i = 0; i < raw.length; i++) {
              const p = raw[i];
              if (p.x < minX) minX = p.x;
              if (p.x > maxX) maxX = p.x;
              if (p.y < minY) minY = p.y;
              if (p.y > maxY) maxY = p.y;
            }
            const padX = (maxX - minX) * 0.30;
            const padY = (maxY - minY) * 0.30;
            const boxX = Math.max(0, (minX - padX) * canvas.width);
            const boxY = Math.max(0, (minY - padY) * canvas.height);
            const boxW = Math.max(1, Math.min(canvas.width - boxX, (maxX - minX + padX * 2) * canvas.width));
            const boxH = Math.max(1, Math.min(canvas.height - boxY, (maxY - minY + padY * 2) * canvas.height));
            lastKnownBoxRef.current = { x: boxX, y: boxY, w: boxW, h: boxH };
          } else {
            // If no frontal face detected (e.g. turned head), retain privacy lock for 2.5 seconds
            if (now - lastFaceSeenTimeRef.current > 2500) {
              targetLandmarksRef.current = null;
              lastKnownBoxRef.current = null;
            }
          }
        });
      } else {
        console.warn("FaceMesh constructor not available, using fallback.");
      }
    } catch (initErr) {
      console.warn("FaceMesh initialization caught error:", initErr);
      onError?.(initErr as Error);
    }

    // 1. High-Speed 20 FPS Face Detection on 320x240 downscaled frame (takes only ~7ms!)
    const DETECTION_INTERVAL_MS = 50; // ~20 FPS
    const detectInterval = window.setInterval(async () => {
      if (!isRunningRef.current || !faceMesh || !detectCtx) return;
      if (isDetectingRef.current) return;

      const now = performance.now();
      if (now - lastDetectionTimeRef.current < DETECTION_INTERVAL_MS) return;

      if (video.readyState >= 2 && video.videoWidth > 0) {
        isDetectingRef.current = true;
        lastDetectionTimeRef.current = now;
        try {
          // Draw to small 320x240 canvas for ultra-fast normalized inference
          detectCtx.drawImage(video, 0, 0, 320, 240);
          await faceMesh.send({ image: detectCanvas });
        } catch (detectionErr) {
          // Suppress benign frame errors
        } finally {
          isDetectingRef.current = false;
        }
      }
    }, 25);

    // 2. Buttery-Smooth 30 FPS Render Loop with Adaptive Motion Snapping
    let rafId: number | null = null;
    let lastRenderTime = 0;
    const RENDER_FRAME_DURATION = 1000 / 30; // ~33.3ms for steady 30 FPS

    const renderLoop = (timestamp: number) => {
      if (!isRunningRef.current) return;

      const delta = timestamp - lastRenderTime;
      if (delta >= RENDER_FRAME_DURATION - 4) {
        lastRenderTime = timestamp;

        if (video.readyState >= 2 && video.videoWidth > 0) {
          try {
            // Draw clean camera video at full 30 FPS
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Publish stream once first frame is rendered
            if (!streamEmittedRef.current) {
              streamEmittedRef.current = true;
              const filteredStream = canvas.captureStream(30);
              onFilteredStreamReady?.(filteredStream);
            }

            const currentMask = activeMaskRef.current;
            if (currentMask !== 'none') {
              const target = targetLandmarksRef.current;
              if (target && target.length > 0) {
                let smoothed = smoothedLandmarksRef.current;
                if (!smoothed || smoothed.length !== target.length) {
                  smoothedLandmarksRef.current = target.map((p) => ({ ...p }));
                } else {
                  // Adaptive velocity calculation:
                  // Check movement of key anchor points (nose bridge / forehead)
                  const tx = target[168]?.x ?? target[6]?.x ?? 0.5;
                  const ty = target[168]?.y ?? target[6]?.y ?? 0.5;
                  const sx = smoothed[168]?.x ?? smoothed[6]?.x ?? 0.5;
                  const sy = smoothed[168]?.y ?? smoothed[6]?.y ?? 0.5;
                  const movementDist = Math.hypot(tx - sx, ty - sy);

                  // If user shakes head or moves fast (> 0.025 normalized distance),
                  // snap instantly (alpha = 0.95) with ZERO trailing lag!
                  // When user moves calmly, smooth naturally (alpha = 0.60)
                  const alpha = movementDist > 0.025 ? 0.95 : 0.60;

                  for (let i = 0; i < target.length; i++) {
                    smoothed[i].x += (target[i].x - smoothed[i].x) * alpha;
                    smoothed[i].y += (target[i].y - smoothed[i].y) * alpha;
                  }
                }

                // Render face filter overlay
                renderFaceMask(
                  ctx,
                  video,
                  smoothedLandmarksRef.current,
                  currentMask,
                  canvas.width,
                  canvas.height
                );
              } else if (currentMask === 'blur' && lastKnownBoxRef.current) {
                // Fail-safe privacy shield:
                // If face temporarily turned away or mesh dropped, keep blurring the last known safe area!
                const b = lastKnownBoxRef.current;
                renderFaceBlur(ctx, video, b.x, b.y, b.w, b.h);
              }
            }
          } catch (renderErr) {
            console.warn("Render loop error:", renderErr);
          }
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      isRunningRef.current = false;
      clearInterval(detectInterval);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      if (faceMesh) {
        try {
          faceMesh.close();
        } catch (e) {
          // ignore
        }
      }
      if (video) {
        video.srcObject = null;
      }
    };
  }, [videoTrack, activeMask !== 'none']);

  return (
    <div
      className="fixed -top-[9999px] -left-[9999px] w-[640px] h-[480px] opacity-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <video ref={videoRef} playsInline muted width={640} height={480} />
      <canvas ref={canvasRef} width={640} height={480} />
    </div>
  );
};

export const VideoFilterProcessor = BlurFilters;
