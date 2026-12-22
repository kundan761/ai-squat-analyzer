
import { useEffect, useRef } from "react";
import {
  initializePoseDetection,
  detectPose,
} from "../services/poseDetection";

interface PoseOverlayProps {
  video: HTMLVideoElement | null;
}

const CONNECTIONS: [number, number][] = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
  [27, 29],
  [29, 31],
  [28, 30],
  [30, 32],
];

export default function PoseOverlay({ video }: PoseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Check that the video element exists.
    if (!video) return;

    // Create a non-null reference for TypeScript.
    const videoElement: HTMLVideoElement = video;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let animationId = 0;
    let active = true;
    let lastVideoTime = -1;
    let lastTimestamp = 0;

    async function startDetection() {
      try {
        await initializePoseDetection();

        if (!active) return;

        console.log("Starting pose detection...");

        function processFrame() {
          if (!active) return;

          if (
            !videoElement.paused &&
            !videoElement.ended &&
            videoElement.readyState >=
              HTMLMediaElement.HAVE_CURRENT_DATA
          ) {
            const width = videoElement.videoWidth;
            const height = videoElement.videoHeight;
            const currentTime = videoElement.currentTime;

            if (
              width > 0 &&
              height > 0 &&
              currentTime !== lastVideoTime
            ) {
              lastVideoTime = currentTime;

              // Ensure timestamps always increase.
              const timestamp = Math.max(
                1,
                Math.round(currentTime * 1000),
                lastTimestamp + 1
              );

              lastTimestamp = timestamp;

              // Match canvas resolution to video resolution.
              canvas.width = width;
              canvas.height = height;

              context.clearRect(0, 0, width, height);

              // Detect body landmarks.
              const result = detectPose(
                videoElement,
                timestamp
              );

              const landmarks = result.landmarks?.[0];

              if (landmarks) {
                // Draw skeleton connections.
                context.strokeStyle = "#00e676";
                context.lineWidth = Math.max(2, width / 300);

                for (const [start, end] of CONNECTIONS) {
                  const a = landmarks[start];
                  const b = landmarks[end];

                  if (
                    a &&
                    b &&
                    (a.visibility ?? 1) > 0.5 &&
                    (b.visibility ?? 1) > 0.5
                  ) {
                    context.beginPath();
                    context.moveTo(a.x * width, a.y * height);
                    context.lineTo(b.x * width, b.y * height);
                    context.stroke();
                  }
                }

                // Draw detected landmark points.
                context.fillStyle = "#ff1744";

                landmarks.forEach((point) => {
                  if ((point.visibility ?? 1) <= 0.5) return;

                  context.beginPath();
                  context.arc(
                    point.x * width,
                    point.y * height,
                    Math.max(3, width / 180),
                    0,
                    Math.PI * 2
                  );
                  context.fill();
                });
              }
            }
          }

          // Continue processing video frames.
          animationId = requestAnimationFrame(processFrame);
        }

        processFrame();
      } catch (error) {
        console.error("Pose detection failed:", error);
      }
    }

    startDetection();

    // Clean up when the component unmounts or video changes.
    return () => {
      active = false;
      cancelAnimationFrame(animationId);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [video]);

  return (
    <canvas
      ref={canvasRef}
      className="pose-overlay"
    />
  );
}
