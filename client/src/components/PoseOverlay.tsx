
import { useEffect, useRef } from "react";

import {
  initializePoseDetection,
  detectPose,
} from "../services/poseDetection";

import {
  calculateSquatAngles,
  calculateTorsoInclination,
} from "../services/angleCalculator";

import {
  RepDetector,
} from "../services/repDetector";

import type {
  RepStatistics,
} from "../services/repDetector";

interface PoseOverlayProps {
  video: HTMLVideoElement | null;
  onRepsUpdate?: (reps: RepStatistics[]) => void;
}

const POSE_CONNECTIONS: [number, number][] = [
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
  [27, 31],
  [24, 26],
  [26, 28],
  [28, 32],
];

export default function PoseOverlay({
  video,
  onRepsUpdate,
}: PoseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!video) return;

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    let animationFrameId = 0;
    let isActive = true;
    let lastLogTime = 0;
    let lastTimestamp = 0;

    const repDetector = new RepDetector();

    const runDetection = async () => {
      try {
        await initializePoseDetection();

        if (!isActive) return;

        console.log("Starting pose detection...");

        const detectFrame = () => {
          if (!isActive) return;

          if (
            video.readyState >=
            HTMLMediaElement.HAVE_CURRENT_DATA
          ) {
            const width = video.videoWidth;
            const height = video.videoHeight;

            if (width > 0 && height > 0) {
              canvas.width = width;
              canvas.height = height;

              context.clearRect(0, 0, width, height);

              const timestamp = Math.max(
                1,
                Math.round(video.currentTime * 1000),
                lastTimestamp + 1
              );

              lastTimestamp = timestamp;

              const results = detectPose(video, timestamp);

              if (results.landmarks.length > 0) {
                const landmarks = results.landmarks[0];

                // Calculate squat joint angles.
                const angles = calculateSquatAngles(
                  landmarks,
                  width,
                  height
                );

                // Calculate torso inclination using shoulder and hip landmarks.
                const torsoInclination =
                  calculateTorsoInclination(
                    landmarks,
                    width,
                    height
                  );

                // Update repetition detector with joint angles and torso measurement.
                const repResult = repDetector.update(
                  angles,
                  timestamp,
                  torsoInclination
                );

                // Draw skeleton connections.
                context.strokeStyle = "#00FF00";
                context.lineWidth = 3;

                for (const [start, end] of POSE_CONNECTIONS) {
                  const pointA = landmarks[start];
                  const pointB = landmarks[end];

                  if (!pointA || !pointB) continue;

                  if (
                    (pointA.visibility ?? 1) < 0.5 ||
                    (pointB.visibility ?? 1) < 0.5
                  ) {
                    continue;
                  }

                  context.beginPath();

                  context.moveTo(
                    pointA.x * width,
                    pointA.y * height
                  );

                  context.lineTo(
                    pointB.x * width,
                    pointB.y * height
                  );

                  context.stroke();
                }

                // Draw pose landmarks.
                for (const landmark of landmarks) {
                  if ((landmark.visibility ?? 1) < 0.5) {
                    continue;
                  }

                  const x = landmark.x * width;
                  const y = landmark.y * height;

                  context.beginPath();

                  context.arc(
                    x,
                    y,
                    4,
                    0,
                    2 * Math.PI
                  );

                  context.fillStyle = "red";
                  context.fill();
                }

                // Draw live analysis panel.
                context.fillStyle = "rgba(0, 0, 0, 0.8)";

                context.fillRect(
                  10,
                  10,
                  270,
                  165
                );

                context.fillStyle = "#FFFFFF";
                context.font = "bold 18px Arial";

                context.fillText(
                  `Reps: ${repResult.repCount}`,
                  20,
                  38
                );

                context.font = "15px Arial";

                context.fillText(
                  `Phase: ${repResult.phase}`,
                  20,
                  65
                );

                context.fillText(
                  `Knee angle: ${
                    repResult.kneeAngle ?? "--"
                  }°`,
                  20,
                  92
                );

                context.fillText(
                  `Torso angle: ${
                    torsoInclination !== null
                      ? `${torsoInclination.toFixed(1)}°`
                      : "--"
                  }`,
                  20,
                  119
                );

                context.fillText(
                  `Side: ${repResult.selectedSide}`,
                  20,
                  146
                );

                // Handle completed repetitions.
                if (repResult.completedRep) {
                  const history = repDetector.getHistory();

                  console.log(
                    "Completed Squat Rep:",
                    repResult.completedRep
                  );

                  console.log(
                    "Rep History:",
                    history
                  );

                  // Update React dashboard.
                  onRepsUpdate?.(history);
                }

                // Log current analysis once per second.
                const now = performance.now();

                if (now - lastLogTime >= 1000) {
                  console.log(
                    "Squat Joint Angles:",
                    angles
                  );

                  console.log(
                    "Torso Inclination:",
                    torsoInclination
                  );

                  console.log(
                    "Repetition Analysis:",
                    repResult
                  );

                  lastLogTime = now;
                }
              } else {
                context.clearRect(0, 0, width, height);
              }
            }
          }

          if (isActive) {
            animationFrameId =
              requestAnimationFrame(detectFrame);
          }
        };

        detectFrame();
      } catch (error) {
        console.error(
          "Pose detection failed:",
          error
        );
      }
    };

    void runDetection();

    return () => {
      isActive = false;
      cancelAnimationFrame(animationFrameId);
    };
  }, [video, onRepsUpdate]);

  return (
    <canvas
      ref={canvasRef}
      className="pose-overlay"
    />
  );
}
