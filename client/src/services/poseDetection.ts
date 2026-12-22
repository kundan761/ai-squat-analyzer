
import {
  FilesetResolver,
  PoseLandmarker,
} from "@mediapipe/tasks-vision";

let poseLandmarker: PoseLandmarker | null = null;

export async function initializePoseDetection() {
  if (poseLandmarker) {
    return poseLandmarker;
  }

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );

  poseLandmarker = await PoseLandmarker.createFromOptions(
    vision,
    {
      baseOptions: {
        modelAssetPath: "/models/pose_landmarker_lite.task",
        delegate: "CPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
    }
  );

  console.log("MediaPipe initialized successfully!");

  return poseLandmarker;
}

export function detectPose(
  video: HTMLVideoElement,
  timestamp: number
) {
  if (!poseLandmarker) {
    throw new Error("Pose detection is not initialized.");
  }

  return poseLandmarker.detectForVideo(video, timestamp);
}
