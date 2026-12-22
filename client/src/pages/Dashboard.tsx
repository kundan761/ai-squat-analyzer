
import type { Page } from "../components/layout/Sidebar";

interface DashboardProps {
  onNavigate: (page: Page) => void;
  backendOnline: boolean | null;
}

export default function Dashboard({
  onNavigate,
  backendOnline,
}: DashboardProps) {
  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-content">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            AI FITNESS ANALYTICS
          </span>

          <h2>
            Understand your movement.
            <br />
            <span>Improve your squat.</span>
          </h2>

          <p>
            Use AI-powered pose detection to analyze your squat
            technique, track repetitions, and review your performance.
          </p>

          <button
            className="primary-button"
            onClick={() => onNavigate("analysis")}
          >
            Start New Analysis <span>→</span>
          </button>
        </div>

        <div className="welcome-graphic">
          <div className="graphic-ring ring-one" />
          <div className="graphic-ring ring-two" />
          <div className="graphic-center">
            <span>AI</span>
            <small>POSE</small>
          </div>
          <span className="graphic-label label-top">MOTION</span>
          <span className="graphic-label label-bottom">ANALYTICS</span>
        </div>
      </section>

      <section className="section-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h2>Your workspace</h2>
          <p>Everything you need to analyze your squat performance.</p>
        </div>
      </section>

      <section className="overview-grid">
        <article className="overview-card">
          <div className="overview-card-top">
            <div className="overview-icon lime">◎</div>
            <span className="card-label">VIDEO ANALYSIS</span>
          </div>
          <h3>Analyze your form</h3>
          <p>
            Upload a workout video and visualize your body landmarks
            and joint movements.
          </p>
          <button
            className="text-button"
            onClick={() => onNavigate("analysis")}
          >
            Open analysis <span>→</span>
          </button>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <div className="overview-icon purple">↺</div>
            <span className="card-label">SAVED REPORTS</span>
          </div>
          <h3>Review your history</h3>
          <p>
            Access your previously generated assessments and
            review your squat results.
          </p>
          <button
            className="text-button"
            onClick={() => onNavigate("history")}
          >
            View history <span>→</span>
          </button>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <div className="overview-icon blue">ⓘ</div>
            <span className="card-label">GETTING STARTED</span>
          </div>
          <h3>Record correctly</h3>
          <p>
            Learn how to position your camera and record a video
            suitable for pose detection.
          </p>
          <button
            className="text-button"
            onClick={() => onNavigate("instructions")}
          >
            Read instructions <span>→</span>
          </button>
        </article>
      </section>

      <section className="system-card">
        <div className="system-card-icon">✦</div>

        <div className="system-card-content">
          <h3>Analysis system status</h3>
          <p>
            {backendOnline === true
              ? "Your backend API is connected and ready to receive requests."
              : backendOnline === false
                ? "The backend API is not responding. Start your Express server to use upload and assessment features."
                : "Checking connection to your backend API..."}
          </p>
        </div>

        <span
          className={`system-badge ${
            backendOnline === true
              ? "success"
              : backendOnline === false
                ? "danger"
                : ""
          }`}
        >
          {backendOnline === true
            ? "CONNECTED"
            : backendOnline === false
              ? "OFFLINE"
              : "CHECKING"}
        </span>
      </section>
    </div>
  );
}
