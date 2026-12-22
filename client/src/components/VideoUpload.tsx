
import { useEffect, useState } from "react";
import backendUrl from "../constants/api";

interface UploadedVideo {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
}

function VideoUpload() {
  const [video, setVideo] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadedVideo, setUploadedVideo] =
    useState<UploadedVideo | null>(null);

  useEffect(() => {
    if (!video) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(video);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [video]);

  function handleVideoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    setMessage("");
    setUploadedVideo(null);

    if (!selectedFile) {
      setVideo(null);
      return;
    }

    const allowedTypes = [
      "video/mp4",
      "video/quicktime",
      "video/webm"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setMessage("Please select an MP4, MOV, or WebM video.");
      setVideo(null);
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      setMessage("Video must be smaller than 100 MB.");
      setVideo(null);
      event.target.value = "";
      return;
    }

    setVideo(selectedFile);
  }

  async function handleUpload() {
    if (!video) {
      setMessage("Please select a video first.");
      return;
    }

    setUploading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("video", video);

    try {
      const response = await fetch(
        `${backendUrl}/api/videos/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed.");
      }

      setUploadedVideo(data.video);
      setMessage(data.message);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="upload-card">
      <h2>Upload Your Squat Video</h2>

      <p>Select a video to preview and upload.</p>

      <input
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        onChange={handleVideoChange}
      />

      {previewUrl && (
        <div className="video-preview">
          <h3>Video Preview</h3>

          <video
            src={previewUrl}
            controls
            width="100%"
          />
        </div>
      )}

      {video && (
        <p>
          Selected: <strong>{video.name}</strong>
        </p>
      )}

      <button
        onClick={handleUpload}
        disabled={!video || uploading}
      >
        {uploading ? "Uploading..." : "Upload Video"}
      </button>

      {message && <p>{message}</p>}

      {uploadedVideo && (
        <div>
          <h3>Upload Details</h3>
          <p>Filename: {uploadedVideo.filename}</p>
          <p>
            Size: {(uploadedVideo.size / (1024 * 1024)).toFixed(2)} MB
          </p>
          <p>Video ID: {uploadedVideo.id}</p>
        </div>
      )}
    </section>
  );
}

export default VideoUpload;
