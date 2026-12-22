
import type { RepStatistics } from "../services/repDetector";

interface AnalysisDashboardProps {
  reps: RepStatistics[];
}

function formatDuration(durationMs: number): string {
  return `${(durationMs / 1000).toFixed(2)} s`;
}

export default function AnalysisDashboard({
  reps,
}: AnalysisDashboardProps) {
  const totalReps = reps.length;

  const averageDuration =
    totalReps > 0
      ? reps.reduce((sum, rep) => sum + rep.durationMs, 0) /
        totalReps
      : 0;

  const averageMinimumAngle =
    totalReps > 0
      ? reps.reduce(
          (sum, rep) => sum + rep.minimumKneeAngle,
          0
        ) / totalReps
      : 0;

  const averageMaximumAngle =
    totalReps > 0
      ? reps.reduce(
          (sum, rep) => sum + rep.maximumKneeAngle,
          0
        ) / totalReps
      : 0;

  return (
    <section className="analysis-dashboard">
      <h2>Squat Analysis Dashboard</h2>

      <div className="dashboard-stats">
        <div className="stat-card">
          <span className="stat-label">
            Total Repetitions
          </span>
          <strong className="stat-value">
            {totalReps}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            Average Duration
          </span>
          <strong className="stat-value">
            {formatDuration(averageDuration)}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            Average Minimum Knee Angle
          </span>
          <strong className="stat-value">
            {totalReps > 0
              ? `${averageMinimumAngle.toFixed(1)}°`
              : "--"}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            Average Maximum Knee Angle
          </span>
          <strong className="stat-value">
            {totalReps > 0
              ? `${averageMaximumAngle.toFixed(1)}°`
              : "--"}
          </strong>
        </div>
      </div>

      <div className="rep-history">
        <h3>Individual Repetition Statistics</h3>

        {totalReps === 0 ? (
          <p className="empty-history">
            No completed repetitions yet.
            Play your squat video to begin analysis.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Rep</th>
                  <th>Minimum Knee Angle</th>
                  <th>Maximum Knee Angle</th>
                  <th>Duration</th>
                  <th>Knee Side</th>
                </tr>
              </thead>

              <tbody>
                {reps.map((rep) => (
                  <tr key={rep.repNumber}>
                    <td>{rep.repNumber}</td>
                    <td>
                      {rep.minimumKneeAngle}°
                    </td>
                    <td>
                      {rep.maximumKneeAngle}°
                    </td>
                    <td>
                      {formatDuration(rep.durationMs)}
                    </td>
                    <td>{rep.kneeSide}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
