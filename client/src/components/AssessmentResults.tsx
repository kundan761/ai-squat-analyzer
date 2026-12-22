
import "./AssessmentResults.css";

interface Metric {
  name: string;
  value: number | null;
  unit: string;
  status: "good" | "needs_improvement" | "cannot_assess";
  message: string;
}

interface RepAssessment {
  repNumber: number;
  overallStatus: "good" | "needs_improvement" | "cannot_assess";
  metrics: Metric[];
  recommendations: string[];
}

interface TechniqueCriterion {
  name: string;
  status: "good" | "needs_improvement" | "cannot_assess";
  score: number | null;
  message: string;
  recommendation: string;
  measuredValue?: number;
  measuredUnit?: string;
}

interface Assessment {
  videoId: string;
  totalReps: number;
  overallScore: number | null;
  summary: string;
  assessments: RepAssessment[];
  techniqueAssessment?: {
    overallScore: number | null;
    totalReps: number;
    criteria: TechniqueCriterion[];
    summary: string;
    recommendations: string[];
  };
  createdAt: string;
}

interface AssessmentResultsProps {
  assessment: Assessment;
}

function getStatusLabel(status: string) {
  switch (status) {
    case "good":
      return "Good";
    case "needs_improvement":
      return "Needs Improvement";
    default:
      return "Cannot Assess";
  }
}

function getScoreLabel(score: number | null) {
  return score === null ? "N/A" : `${score}/100`;
}

export default function AssessmentResults({
  assessment,
}: AssessmentResultsProps) {
  const technique = assessment.techniqueAssessment;

  return (
    <div className="assessment-results">

      {/* Overall Score */}
      <section className="results-overview">
        <div>
          <span className="results-eyebrow">
            SQUAT ANALYSIS REPORT
          </span>

          <h2>Assessment Results</h2>

          <p>{assessment.summary}</p>
        </div>

        <div className="overall-score">
          <strong>
            {getScoreLabel(assessment.overallScore)}
          </strong>
          <span>Overall Score</span>
        </div>
      </section>

      {/* General Statistics */}
      <section className="results-stats">
        <div className="result-stat">
          <span>Total Repetitions</span>
          <strong>{assessment.totalReps}</strong>
        </div>

        <div className="result-stat">
          <span>Assessment Date</span>
          <strong>
            {new Date(assessment.createdAt).toLocaleDateString()}
          </strong>
        </div>
      </section>

      {/* Technique Assessment */}
      {technique && (
        <section className="technique-section">
          <div className="section-heading">
            <div>
              <span className="results-eyebrow">
                TECHNIQUE EVALUATION
              </span>

              <h3>Movement Analysis</h3>
            </div>

            <strong className="technique-score">
              {getScoreLabel(technique.overallScore)}
            </strong>
          </div>

          <div className="criteria-grid">
            {technique.criteria.map((criterion, index) => (
              <article
                className="criterion-card"
                key={`${criterion.name}-${index}`}
              >
                <div className="criterion-top">
                  <h4>{criterion.name}</h4>

                  <span
                    className={`status-badge ${criterion.status}`}
                  >
                    {getStatusLabel(criterion.status)}
                  </span>
                </div>

                {criterion.score !== null && (
                  <strong className="criterion-score">
                    {criterion.score}/100
                  </strong>
                )}

                <p>{criterion.message}</p>

                {criterion.measuredValue !== undefined && (
                  <div className="measured-value">
                    <span>Measured value</span>

                    <strong>
                      {criterion.measuredValue}
                      {criterion.measuredUnit
                        ? ` ${criterion.measuredUnit}`
                        : ""}
                    </strong>
                  </div>
                )}

                <div className="criterion-recommendation">
                  <strong>Recommendation</strong>
                  <p>{criterion.recommendation}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Overall Recommendations */}
          {technique.recommendations.length > 0 && (
            <div className="technique-recommendations">
              <h4>Improvement Recommendations</h4>

              <ul>
                {technique.recommendations.map(
                  (recommendation, index) => (
                    <li key={index}>{recommendation}</li>
                  )
                )}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Individual Repetitions */}
      <section className="individual-reps">
        <div className="section-heading">
          <div>
            <span className="results-eyebrow">
              REP-BY-REP BREAKDOWN
            </span>

            <h3>Individual Repetitions</h3>
          </div>
        </div>

        {assessment.assessments.length === 0 ? (
          <p>No completed repetitions were assessed.</p>
        ) : (
          assessment.assessments.map((rep) => (
            <article
              className="rep-result-card"
              key={rep.repNumber}
            >
              <div className="rep-result-header">
                <h4>Repetition {rep.repNumber}</h4>

                <span
                  className={`status-badge ${rep.overallStatus}`}
                >
                  {getStatusLabel(rep.overallStatus)}
                </span>
              </div>

              <div className="rep-metrics">
                {rep.metrics.map((metric, index) => (
                  <div
                    className="rep-metric"
                    key={`${metric.name}-${index}`}
                  >
                    <span>{metric.name}</span>

                    <strong>
                      {metric.value === null
                        ? "N/A"
                        : `${metric.value} ${metric.unit}`}
                    </strong>

                    <small>
                      {getStatusLabel(metric.status)}
                    </small>

                    <p>{metric.message}</p>
                  </div>
                ))}
              </div>

              {rep.recommendations.length > 0 && (
                <div className="rep-recommendations">
                  <strong>Recommendations</strong>

                  <ul>
                    {rep.recommendations.map(
                      (recommendation, index) => (
                        <li key={index}>{recommendation}</li>
                      )
                    )}
                  </ul>
                </div>
              )}
            </article>
          ))
        )}
      </section>

    </div>
  );
}
