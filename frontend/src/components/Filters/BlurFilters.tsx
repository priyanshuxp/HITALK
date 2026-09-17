// frontend/src/components/Filters/BlurFilters.tsx
import { useEffect, useRef } from "react";
import { FaceMesh } from "@mediapipe/face_mesh";
import { MaskType, renderFaceMask } from "../../utils/maskRenderer";

export interface VideoFilterProcessorProps {
  videoTrack: MediaStreamTrack | null;
  maskType?: MaskType;
  faceBlurEnabled?: boolean; // Backward compatibility
  onFilteredStreamReady?: (stream: MediaStream) => void;
  onError?: (error: Error) => void;
}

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
  const faceMeshRef = useRef<FaceMesh | null>(null);
  const rafRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);

  useEffect(() => {
    if (!videoTrack || activeMask === 'none') {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = 640;
    canvas.height = 480;

    video.srcObject = new MediaStream([videoTrack]);
    video.play().catch(() => {});

    isRunningRef.current = true;

    const faceMesh = new FaceMesh({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults((res) => {
      if (!isRunningRef.current) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const currentMask = activeMaskRef.current;
      if (currentMask !== 'none' && res.multiFaceLandmarks && res.multiFaceLandmarks.length > 0) {
        renderFaceMask(
          ctx,
          video,
          res.multiFaceLandmarks[0],
          currentMask,
          canvas.width,
          canvas.height
        );
      }
    });

    faceMeshRef.current = faceMesh;

    let isProcessing = false;
    const loop = async () => {
      if (!isRunningRef.current) return;

      if (!isProcessing && video.readyState >= 2 && video.videoWidth > 0) {
        isProcessing = true;
        try {
          await faceMesh.send({ image: video });
        } catch (e) {
          onError?.(e as Error);
        } finally {
          isProcessing = false;
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    loop();

    const filteredStream = canvas.captureStream(30);
    onFilteredStreamReady?.(filteredStream);

    return () => {
      isRunningRef.current = false;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      try {
        faceMesh.close();
      } catch (err) {
        console.warn("Error closing FaceMesh:", err);
      }
    };
  }, [videoTrack, activeMask !== 'none']);

  return (
    <div style={{ display: "none" }}>
      <video ref={videoRef} playsInline muted />
      <canvas ref={canvasRef} />
    </div>
  );
};

export const VideoFilterProcessor = BlurFilters;
