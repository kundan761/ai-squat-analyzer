
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import PoseOverlay from "./PoseOverlay";
import AnalysisDashboard from "./AnalysisDashboard";

import type {
  RepStatistics,
} from "../services/repDetector";

interface UploadedVideo {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
}

export default function VideoUpload() {
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [videoUrl, setVideoUrl] =
    useState<string | null>(null);

  const [videoElement, setVideoElement] =
    useState<HTMLVideoElement | null>(null);

  const [uploading, setUploading] = useState(false);

  const [message, setMessage] = useState("");

  const [uploadedVideo, setUploadedVideo] =
    useState<UploadedVideo | null>(null);

  const [repHistory, setRepHistory] =
    useState<RepStatistics[]>([]);

  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleRepsUpdate = useCallback(
    (reps: RepStatistics[]) => {
      setRepHistory(reps);
    },
    []
  );

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "video/mp4",
      "video/quicktime",
      "video/webm",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage(
        "Please select an MP4, MOV, or WebM video."
      );
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setMessage(
        "Video size must be less than 100MB."
      );
      return;
    }

    setSelectedFile(file);
    setMessage("");
    setUploadedVideo(null);
    setVideoElement(null);
    setRepHistory([]);

    setVideoUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a video first.");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();

      formData.append("video", selectedFile);

      const response = await fetch(
        "http://localhost:5000/api/videos/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Upload failed."
        );
      }

      setUploadedVideo(data.video);
      setMessage("Video uploaded successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-card">
      <h2>Upload Squat Video</h2>

      <input
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        onChange={handleFileChange}
      />

      {videoUrl && (
        <div className="video-container">
          <video
            ref={setVideoElement}
            src={videoUrl}
            controls
            playsInline
          />

          <PoseOverlay
            video={videoElement}
            onRepsUpdate={handleRepsUpdate}
          />
        </div>
      )}

      {selectedFile && (
        <p>Selected: {selectedFile.name}</p>
      )}

      <button
        onClick={handleUpload}
        disabled={!selectedFile || uploading}
      >
        {uploading ? "Uploading..." : "Upload Video"}
      </button>

      {message && <p>{message}</p>}

      {uploadedVideo && (
        <div className="upload-result">
          <h3>Uploaded Video Details</h3>

          <p>
            Filename: {uploadedVideo.originalName}
          </p>

          <p>
            Size:{" "}
            {(
              uploadedVideo.size /
              (1024 * 1024)
            ).toFixed(2)}{" "}
            MB
          </p>

          <p>Video ID: {uploadedVideo.id}</p>
        </div>
      )}

      {videoUrl && (
        <AnalysisDashboard reps={repHistory} />
      )}
    </div>
  );
}
