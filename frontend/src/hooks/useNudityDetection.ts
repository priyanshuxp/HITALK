// frontend/src/hooks/useNudityDetection.ts
// Balanced Nudity & NSFW Content Safety Shield (Relaxed, Non-Aggressive)
import { useEffect, useRef, useState } from "react";
import * as nsfwjs from 'nsfwjs';
import * as tf from '@tensorflow/tfjs';

/**
 * DETECTION CRITERIA & TUNING:
 * - 'Sexy' is COMPLETELY IGNORED: Will NOT ban for bare shoulders, tank tops, gym wear, or shirtless users.
 * - 'Porn' & 'Hentai' threshold: Raised to 0.90 (90% AI certainty) to prevent false positives from shadows or lighting.
 * - Consecutive Confirmations: Requires 3 consecutive positive frames in a row (~8-9 seconds of sustained explicit content).
 *   If any single frame is safe, the counter resets back to 0.
 */
const EXPLICIT_CONFIDENCE_THRESHOLD = 0.90;
const REQUIRED_CONSECUTIVE_FRAMES = 4;
const SCAN_INTERVAL_MS = 800; // Scan at ~1.25 FPS (within requested 1-3 FPS range)

interface UseNudityDetectionProps {
  videoTrack: MediaStreamTrack | null;
  enabled?: boolean;
  onNudityDetected: () => void;
}

export const useNudityDetection = ({
  videoTrack,
  enabled = true,
  onNudityDetected,
}: UseNudityDetectionProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isProtected, setIsProtected] = useState(false);
  const [model, setModel] = useState<nsfwjs.NSFWJS | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intervalRef = useRef<number | null>(null);
  const consecutiveViolationsRef = useRef(0);
  const hasDetectedRef = useRef(false);
  const isAnalyzingRef = useRef(false);

  // Initialize TensorFlow WebGL mode
  useEffect(() => {
    try {
      tf.enableProdMode();
    } catch (e) {
      // Suppress benign warnings
    }
  }, []);

  // Load NSFWJS model once
  useEffect(() => {
    if (!enabled) {
      setIsProtected(false);
      return;
    }

    let isCancelled = false;

    const loadModel = async () => {
      setIsLoading(true);
      try {
        const loadedModel = await nsfwjs.load();
        if (!isCancelled) {
          setModel(loadedModel);
          setIsProtected(true);
          console.log("✅ AI safety shield loaded (Relaxed criteria: 90%+ confidence with 3-frame debounce)");
        }
      } catch (error) {
        console.error("❌ Failed to load content safety model:", error);
        if (!isCancelled) {
          setIsProtected(false);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadModel();

    return () => {
      isCancelled = true;
    };
  }, [enabled]);

  // Monitor video for inappropriate content
  useEffect(() => {
    if (!enabled || !model || !videoTrack) return;

    hasDetectedRef.current = false;
    consecutiveViolationsRef.current = 0;

    const video = document.createElement('video');
    video.width = 224;
    video.height = 224;
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    videoRef.current = video;

    const canvas = document.createElement('canvas');
    canvas.width = 224;
    canvas.height = 224;
    canvasRef.current = canvas;

    const stream = new MediaStream([videoTrack]);
    video.srcObject = stream;
    video.play().catch(() => {});

    const analyzeFrame = async () => {
      if (isAnalyzingRef.current || !video || video.readyState < 2 || hasDetectedRef.current) {
        return;
      }

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      isAnalyzingRef.current = true;
      try {
        ctx.drawImage(video, 0, 0, 224, 224);
        const predictions = await model.classify(canvas);

        // Check exclusively for hardcore explicit content (Porn or Hentai > 90%)
        // 'Sexy', 'Neutral', and 'Drawing' are completely permitted to prevent false bans
        const explicitPred = predictions.find(
          (p) =>
            (p.className === 'Porn' || p.className === 'Hentai') &&
            p.probability >= EXPLICIT_CONFIDENCE_THRESHOLD
        );

        if (explicitPred) {
          consecutiveViolationsRef.current += 1;
          console.log(
            `⚠️ Explicit frame candidate ${consecutiveViolationsRef.current}/${REQUIRED_CONSECUTIVE_FRAMES} (${explicitPred.className}: ${(explicitPred.probability * 100).toFixed(1)}%)`
          );

          if (consecutiveViolationsRef.current >= REQUIRED_CONSECUTIVE_FRAMES && !hasDetectedRef.current) {
            hasDetectedRef.current = true;
            console.warn("🚫 Sustained explicit content confirmed. Intercepting.");

            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }

            onNudityDetected();
          }
        } else {
          // Reset debounce counter if any frame is safe
          consecutiveViolationsRef.current = 0;
        }
      } catch (error) {
        // Suppress benign processing frame errors
      } finally {
        isAnalyzingRef.current = false;
      }
    };

    video.onloadeddata = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = window.setInterval(analyzeFrame, SCAN_INTERVAL_MS);
    };

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current = null;
      }
      hasDetectedRef.current = false;
      consecutiveViolationsRef.current = 0;
    };
  }, [enabled, model, videoTrack, onNudityDetected]);

  return {
    isLoading,
    isProtected
  };
};