
import { useState } from "react";
import AnalysisHistory from "../components/AnalysisHistory";
import AssessmentResults from "../components/AssessmentResults";

export default function History() {
  const [selectedAssessment, setSelectedAssessment] =
    useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSelectAssessment = async (videoId: string) => {
    setLoading(true);
    setMessage("");
    setSelectedAssessment(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/analysis/${videoId}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load assessment."
        );
      }

      setSelectedAssessment(data.analysis);
      setMessage("Assessment loaded successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to load assessment."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="history-page">
      <div className="page-intro">
        <div>
          <span className="eyebrow">YOUR RECORDS</span>
          <h2>Previous assessments</h2>
          <p>
            Browse your saved squat assessments and open a report
            to review its results.
          </p>
        </div>
      </div>

      {message && (
        <div className="history-status-message">
          {message}
        </div>
      )}

      {loading && (
        <div className="loading-card">
          <span className="loading-spinner" />
          Loading assessment...
        </div>
      )}

      {selectedAssessment && (
        <section className="selected-assessment">
          <div className="selected-assessment-header">
            <div>
              <span className="eyebrow">SAVED REPORT</span>
              <h3>Assessment results</h3>
            </div>

            <button
              className="secondary-button"
              onClick={() => setSelectedAssessment(null)}
            >
              Back to history
            </button>
          </div>

          <AssessmentResults
            assessment={selectedAssessment}
          />
        </section>
      )}

      {!selectedAssessment && !loading && (
        <AnalysisHistory
          onSelectAssessment={handleSelectAssessment}
        />
      )}
    </div>
  );
}
