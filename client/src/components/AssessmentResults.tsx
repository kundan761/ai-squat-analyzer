import type {
  SquatAssessment,
  AssessmentStatus,
} from "../types/assessment.types";

interface AssessmentResultsProps {
  assessment: SquatAssessment | null;
}

function getStatusLabel(status: AssessmentStatus): string {
  switch (status) {
    case "good":
      return "Good";
    case "needs_improvement":
      return "Needs Improvement";
    case "cannot_assess":
      return "Cannot Assess";
  }
}

function formatValue(
  value: number | null,
  unit: string
): string {
  if (value === null) return "N/A";

  return `${value}${unit === "degrees" ? "°" : ` ${unit}`}`;
}

export default function AssessmentResults({
  assessment,
}: AssessmentResultsProps) {
  if (!assessment) return null;

  return (
    <section className="assessment-results">
      <h2>Squat Technique Assessment</h2>

      <div className="assessment-overview">
        <div className="assessment-score">
          <span>Overall Score</span>
          <strong>
            {assessment.overallScore !== null
              ? `${assessment.overallScore}%`
              : "N/A"}
          </strong>
          <small>Based on currently implemented checks</small>
        </div>

        <div className="assessment-summary">
          <span>Total Repetitions</span>
          <strong>{assessment.totalReps}</strong>
          <p>{assessment.summary}</p>
        </div>
      </div>

      <h3>Individual Repetition Assessments</h3>

      {assessment.assessments.length === 0 ? (
        <p>No repetition assessments are available.</p>
      ) : (
        <div className="assessment-list">
          {assessment.assessments.map((rep) => (
            <article
              className="rep-assessment-card"
              key={rep.repNumber}
            >
              <div className="rep-assessment-header">
                <h4>Repetition {rep.repNumber}</h4>

                <span
                  className={`assessment-status ${rep.overallStatus}`}
                >
                  {getStatusLabel(rep.overallStatus)}
                </span>
              </div>

              <div className="assessment-metrics">
                {rep.metrics.map((metric, index) => (
                  <div
                    className="assessment-metric"
                    key={`${metric.name}-${index}`}
                  >
                    <div className="metric-heading">
                      <strong>{metric.name}</strong>

                      <span
                        className={`assessment-status ${metric.status}`}
                      >
                        {getStatusLabel(metric.status)}
                      </span>
                    </div>

                    <p className="metric-value">
                      {formatValue(metric.value, metric.unit)}
                    </p>

                    <p className="metric-message">
                      {metric.message}
                    </p>
                  </div>
                ))}
              </div>

              <div className="recommendations">
                <h5>Recommendations</h5>

                {rep.recommendations.length > 0 ? (
                  <ul>
                    {rep.recommendations.map(
                      (recommendation, index) => (
                        <li key={index}>{recommendation}</li>
                      )
                    )}
                  </ul>
                ) : (
                  <p>No recommendations available.</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="assessment-date">
        Generated: {new Date(assessment.createdAt).toLocaleString()}
      </p>
    </section>
  );
}