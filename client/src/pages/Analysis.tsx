
import VideoUpload from "../components/VideoUpload";

export default function Analysis() {
  return (
    <div className="analysis-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">MOVEMENT WORKSPACE</span>
          <h2>Squat analysis</h2>
          <p>
            Upload your video, play it to detect repetitions,
            and generate an assessment of your movement.
          </p>
        </div>

        <div className="analysis-mode-badge">
          <span className="status-dot online" />
          MediaPipe Pose Detection
        </div>
      </div>

      <div className="analysis-workspace">
        <VideoUpload />
      </div>
    </div>
  );
}
