import type {
  AssessmentMetric,
  AssessmentStatus,
  RepAssessment,
} from "../types/assessment.types";
import { RepStatistics } from "../types/rep.types";


function assessMetric(
  name: string,
  value: number | null,
  unit: string,
  min: number,
  max: number,
  message: string
): AssessmentMetric {
  if (value === null || !Number.isFinite(value)) {
    return {
      name,
      value: null,
      unit,
      status: "cannot_assess",
      message: "Insufficient reliable measurement data.",
    };
  }

  const status: AssessmentStatus =
    value >= min && value <= max
      ? "good"
      : "needs_improvement";

  return {
    name,
    value: Number(value.toFixed(2)),
    unit,
    status,
    message,
  };
}

export function assessRepetition(rep: RepStatistics): RepAssessment {
  const durationSeconds = rep.durationMs / 1000;

  const kneeMetric = assessMetric(
    "Minimum Knee Angle",
    rep.minimumKneeAngle,
    "degrees",
    60,
    130,
    "Indicates the maximum knee flexion detected during this repetition."
  );

  const depthMetric = assessMetric(
    "Squat Depth Indicator",
    rep.minimumKneeAngle,
    "degrees",
    0,
    100,
    "Uses the minimum knee angle as a rough indicator of squat depth."
  );

  const durationMetric = assessMetric(
    "Repetition Duration",
    durationSeconds,
    "seconds",
    1,
    6,
    "Measures the total duration of the repetition."
  );

  // Torso inclination is measured but not assigned a pass/fail grade.
  const torsoValue = rep.averageTorsoInclination;

  const torsoMetric: AssessmentMetric = {
    name: "Average Torso Inclination",
    value:
      torsoValue !== null &&
      torsoValue !== undefined &&
      Number.isFinite(torsoValue) &&
      torsoValue >= 0 &&
      torsoValue <= 90
        ? Number(torsoValue.toFixed(1))
        : null,
    unit: "degrees",
    status: "cannot_assess",
    message:
      torsoValue !== null &&
      torsoValue !== undefined &&
      Number.isFinite(torsoValue) &&
      torsoValue >= 0 &&
      torsoValue <= 90
        ? "Torso inclination was measured. No universal pass/fail threshold is applied."
        : "Torso inclination could not be measured reliably."
  };

  const metrics = [
    kneeMetric,
    depthMetric,
    durationMetric,
    torsoMetric,
  ];

  // Exclude measurements that are not graded from the repetition status.
  const assessableMetrics = metrics.filter(
    (metric) => metric.status !== "cannot_assess"
  );

  const needsImprovement = assessableMetrics.some(
    (metric) => metric.status === "needs_improvement"
  );

  const overallStatus: AssessmentStatus =
    assessableMetrics.length === 0
      ? "cannot_assess"
      : needsImprovement
        ? "needs_improvement"
        : "good";

  const recommendations: string[] = [];

  if (kneeMetric.status === "needs_improvement") {
    recommendations.push(
      "Review your squat depth and knee movement."
    );
  }

  if (durationMetric.status === "needs_improvement") {
    recommendations.push(
      "Review your repetition tempo and movement control."
    );
  }

  if (torsoMetric.value === null) {
    recommendations.push(
      "Keep your shoulders and hips visible to improve torso measurement."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "No issues were identified by the currently implemented checks."
    );
  }

  return {
    repNumber: rep.repNumber,
    overallStatus,
    metrics,
    recommendations,
  };
}
