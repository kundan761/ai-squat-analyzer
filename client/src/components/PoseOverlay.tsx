
import { useEffect, useRef } from "react";

import {
  initializePoseDetection,
  detectPose,
} from "../services/poseDetection";

import {
  calculateSquatAngles,
  calculateTorsoInclination,
} from "../services/angleCalculator";

import { RepDetector } from "../services/repDetector";
import type { RepStatistics } from "../services/repDetector";

interface PoseOverlayProps {
  video: HTMLVideoElement;
  onRepsUpdate: (reps: RepStatistics[]) => void;
}

const CONNECTIONS: [number, number][] = [
  [11, 12], [11, 13], [13, 15],
  [12, 14], [14, 16], [11, 23],
  [12, 24], [23, 24], [23, 25],
  [25, 27], [27, 29], [29, 31],
  [24, 26], [26, 28], [28, 30],
  [30, 32],
];

export default function PoseOverlay({
  video,
  onRepsUpdate,
}: PoseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const lastProcessedTimeRef = useRef(-1);
  const callbackRef = useRef(onRepsUpdate);

  useEffect(() => {
    callbackRef.current = onRepsUpdate;
  }, [onRepsUpdate]);

  useEffect(() => {
    let cancelled = false;
    let processing = false;

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    const detector = new RepDetector();
    const history: RepStatistics[] = [];

    lastProcessedTimeRef.current = -1;

    const drawPose = (
      landmarks: any[],
      width: number,
      height: number
    ) => {
      context.lineWidth = 3;
      context.strokeStyle = "#B8F34A";

      CONNECTIONS.forEach(([start, end]) => {
        const first = landmarks[start];
        const second = landmarks[end];

        if (
          !first ||
          !second ||
          (first.visibility ?? 0) < 0.5 ||
          (second.visibility ?? 0) < 0.5
        ) {
          return;
        }

        context.beginPath();
        context.moveTo(first.x * width, first.y * height);
        context.lineTo(second.x * width, second.y * height);
        context.stroke();
      });

      landmarks.forEach((point) => {
        if ((point.visibility ?? 0) < 0.5) return;

        context.beginPath();
        context.arc(
          point.x * width,
          point.y * height,
          4,
          0,
          Math.PI * 2
        );

        context.fillStyle = "#FF5252";
        context.fill();
      });
    };

    const processFrame = async () => {
      if (
        cancelled ||
        processing ||
        video.paused ||
        video.ended ||
        video.readyState < 2
      ) {
        return;
      }

      const width = video.videoWidth;
      const height = video.videoHeight;

      if (!width || !height) return;

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const timestampMs = Math.round(video.currentTime * 1000);

      if (timestampMs <= lastProcessedTimeRef.current) {
        return;
      }

      lastProcessedTimeRef.current = timestampMs;
      processing = true;

      try {
        // MediaPipe VIDEO mode requires the timestamp.
        const results = detectPose(video, timestampMs);

        if (cancelled) return;

        context.clearRect(0, 0, canvas.width, canvas.height);

        const landmarks = results?.landmarks?.[0];

        if (landmarks?.length) {
          drawPose(landmarks, width, height);

          const angles = calculateSquatAngles(
            landmarks,
            width,
            height
          );

          const torsoInclination = calculateTorsoInclination(
            landmarks,
            width,
            height
          );

          const result = detector.update(
            angles,
            timestampMs,
            torsoInclination
          );

          if (result.completedRep) {
            const rep = result.completedRep;
            const durationMs = video.duration * 1000;

            const valid =
              Number.isFinite(durationMs) &&
              rep.startTimeMs >= 0 &&
              rep.endTimeMs > rep.startTimeMs &&
              rep.endTimeMs <= durationMs + 50 &&
              rep.durationMs > 0;

            if (valid) {
              history.push(rep);
              callbackRef.current([...history]);

              console.log(
                `Rep ${rep.repNumber}: ${(
                  rep.startTimeMs / 1000
                ).toFixed(2)}s - ${(
                  rep.endTimeMs / 1000
                ).toFixed(2)}s`
              );
            }
          }
        }
      } catch (error) {
        console.error("Pose detection error:", error);
      } finally {
        processing = false;
      }

      if (
        !cancelled &&
        !video.paused &&
        !video.ended
      ) {
        animationFrameRef.current =
          requestAnimationFrame(processFrame);
      }
    };

    const startDetection = () => {
      if (cancelled || processing) return;

      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      animationFrameRef.current =
        requestAnimationFrame(processFrame);
    };

    const stopDetection = () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };

    const initialize = async () => {
      try {
        await initializePoseDetection();

        if (cancelled) return;

        console.log("MediaPipe initialized successfully!");

        if (!video.paused && !video.ended) {
          startDetection();
        }
      } catch (error) {
        console.error("MediaPipe initialization failed:", error);
      }
    };

    video.addEventListener("play", startDetection);
    video.addEventListener("pause", stopDetection);
    video.addEventListener("ended", stopDetection);

    initialize();

    return () => {
      cancelled = true;
      stopDetection();

      video.removeEventListener("play", startDetection);
      video.removeEventListener("pause", stopDetection);
      video.removeEventListener("ended", stopDetection);
    };
  }, [video]);

  return (
    <canvas
      ref={canvasRef}
      className="pose-overlay"
      aria-hidden="true"
    />
  );
}
