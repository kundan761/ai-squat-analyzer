import { useCallback, useEffect, useState } from "react";

import PoseOverlay from "./PoseOverlay";
import AnalysisDashboard from "./AnalysisDashboard";
import AssessmentResults from "./AssessmentResults";
import AnalysisHistory from "./AnalysisHistory";
import RepTimeline from "./RepTimeline";

import type { RepStatistics } from "../services/repDetector";
import AssessmentPDF from "./AssessmentPDF";

interface UploadedVideo {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
}

interface VideoUploadProps {}

export default function VideoUpload({}: VideoUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(
    null,
  );

  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [message, setMessage] = useState("");
  const [uploadedVideo, setUploadedVideo] = useState<UploadedVideo | null>(
    null,
  );

  const [repHistory, setRepHistory] = useState<RepStatistics[]>([]);
  const [assessment, setAssessment] = useState<any>(null);

  // Release the current video URL when the component unmounts
  // or when a new video URL replaces it.
  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  // Update repetition history when a repetition is completed.
  const handleRepsUpdate = useCallback((reps: RepStatistics[]) => {
    setRepHistory(reps);
    setAssessment(null);
  }, []);

  // Handle video selection.
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["video/mp4", "video/quicktime", "video/webm"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select an MP4, MOV, or WebM video.");
      event.target.value = "";
      return;
    }

    const MAX_FILE_SIZE = 100 * 1024 * 1024;

    if (file.size > MAX_FILE_SIZE) {
      setMessage("Video size must not exceed 100 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setVideoUrl(URL.createObjectURL(file));

    setVideoElement(null);
    setUploadedVideo(null);
    setRepHistory([]);
    setAssessment(null);

    setMessage("Video selected successfully. Upload it to continue.");
  };

  // Upload video to Express backend.
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a video first.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("video", selectedFile);

      const response = await fetch("http://localhost:5000/api/videos/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Video upload failed.");
      }

      setUploadedVideo(data.video ?? data);
      setMessage("Video uploaded successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong during upload.",
      );
    } finally {
      setUploading(false);
    }
  };

  // Generate squat assessment using detected repetitions.
  const handleAnalyze = async () => {
    if (!uploadedVideo) {
      setMessage("Please upload the video first.");
      return;
    }

    if (repHistory.length === 0) {
      setMessage("Play the video to detect completed repetitions first.");
      return;
    }

    setAnalyzing(true);
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/analysis/${uploadedVideo.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reps: repHistory,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Analysis failed.");
      }

      setAssessment(data.analysis);
      setMessage("Squat assessment generated and saved successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to analyze squat.",
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // Retrieve a previously saved assessment.
  const handleOpenAssessment = async (videoId: string) => {
    setMessage("Loading saved assessment...");

    try {
      const response = await fetch(
        `http://localhost:5000/api/analysis/${videoId}`,
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load saved assessment.");
      }

      setAssessment(data.analysis);
      setMessage("Saved assessment loaded successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to load saved assessment.",
      );
    }
  };

  const analyzeTooltip = !uploadedVideo
    ? "Upload the video first to enable squat analysis."
    : repHistory.length === 0
      ? "Play the video to detect completed repetitions."
      : "";

  return (
    <div className="video-upload-container">
      <h2>AI Squat Analyzer</h2>

      {/* Video selection */}
      <div className="upload-section">
        <input
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          onChange={handleFileChange}
        />

        <button
          className="upload-button"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
        >
          {uploading ? "Uploading..." : "Upload Video"}
        </button>
      </div>

      {/* Status message */}
      {message && (
        <p className="status-message" role="status">
          {message}
        </p>
      )}

      {/* Video preview and pose detection */}
      {videoUrl && (
        <div className="video-section">
          <h3>Video Preview</h3>

          <div className="video-container">
            <video
              ref={setVideoElement}
              src={videoUrl}
              controls
              playsInline
              preload="metadata"
            />

            {videoElement && (
              <PoseOverlay
                video={videoElement}
                onRepsUpdate={handleRepsUpdate}
              />
            )}
          </div>

          <RepTimeline video={videoElement} reps={repHistory} />
        </div>
      )}

      {/* Uploaded video information */}
      {uploadedVideo && (
        <div className="upload-success">
          <h3>Uploaded Video Details</h3>

          <p>
            <strong>Filename:</strong> {uploadedVideo.originalName}
          </p>

          <p>
            <strong>Video ID:</strong> {uploadedVideo.id}
          </p>

          <p>
            <strong>Size:</strong>{" "}
            {(uploadedVideo.size / (1024 * 1024)).toFixed(2)} MB
          </p>
        </div>
      )}

      {/* Repetition statistics */}
      {repHistory.length > 0 && <AnalysisDashboard reps={repHistory} />}

      {/* Generate assessment */}
      {videoUrl && (
        <div className="analyze-button-container">
          <div className="analyze-button-wrapper" data-tooltip={analyzeTooltip}>
            <button
              className="analyze-button"
              onClick={handleAnalyze}
              disabled={!uploadedVideo || repHistory.length === 0 || analyzing}
            >
              {analyzing ? "Analyzing..." : "Analyze Squat"}
            </button>
          </div>
        </div>
      )}

      {/* Assessment results */}
      {assessment && (
        <div className="assessment-report-section">
          <AssessmentResults assessment={assessment} />

          <AssessmentPDF assessment={assessment} />
        </div>
      )}
      {/* Previously saved assessments */}
      <AnalysisHistory onSelectAssessment={handleOpenAssessment} />
    </div>
  );
}
