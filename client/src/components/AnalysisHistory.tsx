import { useEffect, useState } from "react";

interface HistoryItem {
  videoId: string;
  totalReps: number;
  overallScore: number | null;
  summary: string;
  createdAt: string;
}

interface AnalysisHistoryProps {
  onSelectAssessment: (videoId: string) => void;
}

export default function AnalysisHistory({
  onSelectAssessment,
}: AnalysisHistoryProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await fetch("http://localhost:5000/api/analysis");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load analysis history.");
        }

        setHistory(data.history);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, []);

  return (
    <section className="history-section">
      <h2>Previous Analyses</h2>
      <p className="history-description">
        View assessments you have previously generated.
      </p>

      {loading && <p>Loading analysis history...</p>}

      {!loading && error && (
        <p className="history-error">{error}</p>
      )}

      {!loading && !error && history.length === 0 && (
        <p className="history-empty">
          No saved assessments yet. Upload a video and analyze your squat to
          create your first assessment.
        </p>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="history-list">
          {history.map((item) => (
            <article className="history-card" key={item.videoId}>
              <div className="history-card-details">
                <h3>
                  Assessment{" "}
                  {new Date(item.createdAt).toLocaleDateString()}
                </h3>

                <p>
                  Repetitions: <strong>{item.totalReps}</strong>
                </p>

                <p>
                  Score:{" "}
                  <strong>
                    {item.overallScore === null
                      ? "Not available"
                      : `${item.overallScore}%`}
                  </strong>
                </p>

                <p className="history-summary">{item.summary}</p>
              </div>

              <button
                className="history-view-button"
                onClick={() => onSelectAssessment(item.videoId)}
              >
                View Assessment
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}