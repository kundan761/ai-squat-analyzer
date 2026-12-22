
import {
  RepMeasurement,
  TechniqueAssessment,
  TechniqueCriterion,
} from "../types/techniqueAssessment.types";

// These are initial screening thresholds, not universal
// clinical or biomechanical standards.
const DEPTH_TARGET_ANGLE = 110;
const DEPTH_LIMIT_ANGLE = 130;

const MIN_REP_DURATION_MS = 1000;
const MAX_REP_DURATION_MS = 8000;

function assessSquatDepth(
  reps: RepMeasurement[]
): TechniqueCriterion {
  if (reps.length === 0) {
    return {
      name: "Squat depth",
      status: "cannot_assess",
      score: null,
      message: "No completed repetitions were available.",
      recommendation: "Record and complete a squat repetition.",
    };
  }

  const validAngles = reps
    .map((rep) => rep.minimumKneeAngle)
    .filter(
      (angle) =>
        Number.isFinite(angle) &&
        angle >= 0 &&
        angle <= 180
    );

  if (validAngles.length === 0) {
    return {
      name: "Squat depth",
      status: "cannot_assess",
      score: null,
      message: "Valid knee-angle measurements were unavailable.",
      recommendation: "Ensure your knees are clearly visible.",
    };
  }

  const averageMinimumAngle =
    validAngles.reduce((sum, angle) => sum + angle, 0) /
    validAngles.length;

  if (averageMinimumAngle <= DEPTH_TARGET_ANGLE) {
    return {
      name: "Squat depth",
      status: "good",
      score: 100,
      measuredValue: Math.round(averageMinimumAngle),
      measuredUnit: "degrees",
      message: "Your measured knee angles indicate good squat depth.",
      recommendation: "Continue maintaining consistent depth.",
    };
  }

  if (averageMinimumAngle <= DEPTH_LIMIT_ANGLE) {
    return {
      name: "Squat depth",
      status: "needs_improvement",
      score: 70,
      measuredValue: Math.round(averageMinimumAngle),
      measuredUnit: "degrees",
      message: "Your squat depth may be slightly limited.",
      recommendation:
        "Work toward a greater and more consistent range of motion, if comfortable.",
    };
  }

  return {
    name: "Squat depth",
    status: "needs_improvement",
    score: 40,
    measuredValue: Math.round(averageMinimumAngle),
    measuredUnit: "degrees",
    message: "Your measured knee angles suggest limited squat depth.",
    recommendation:
      "Gradually improve your squat range of motion while maintaining control.",
  };
}

function assessRepConsistency(
  reps: RepMeasurement[]
): TechniqueCriterion {
  if (reps.length < 3) {
    return {
      name: "Rep consistency",
      status: "cannot_assess",
      score: null,
      message: "At least three repetitions are needed for this assessment.",
      recommendation:
        "Record at least three complete repetitions at a steady pace.",
    };
  }

  const durations = reps
    .map((rep) => rep.durationMs)
    .filter(
      (duration) =>
        Number.isFinite(duration) && duration > 0
    );

  if (durations.length < 3) {
    return {
      name: "Rep consistency",
      status: "cannot_assess",
      score: null,
      message: "There are not enough valid repetition durations.",
      recommendation: "Record a clearer video with complete repetitions.",
    };
  }

  const mean =
    durations.reduce((sum, duration) => sum + duration, 0) /
    durations.length;

  if (mean === 0) {
    return {
      name: "Rep consistency",
      status: "cannot_assess",
      score: null,
      message: "Repetition duration could not be calculated.",
      recommendation: "Record complete repetitions.",
    };
  }

  const variance =
    durations.reduce(
      (sum, duration) => sum + Math.pow(duration - mean, 2),
      0
    ) / durations.length;

  const standardDeviation = Math.sqrt(variance);
  const coefficientOfVariation = (standardDeviation / mean) * 100;

  if (coefficientOfVariation <= 15) {
    return {
      name: "Rep consistency",
      status: "good",
      score: 100,
      measuredValue: Math.round(coefficientOfVariation),
      measuredUnit: "%",
      message: "Your repetition durations are consistent.",
      recommendation: "Maintain this controlled rhythm.",
    };
  }

  if (coefficientOfVariation <= 30) {
    return {
      name: "Rep consistency",
      status: "needs_improvement",
      score: 70,
      measuredValue: Math.round(coefficientOfVariation),
      measuredUnit: "%",
      message: "Your repetition durations vary somewhat.",
      recommendation: "Try to maintain a steadier movement tempo.",
    };
  }

  return {
    name: "Rep consistency",
    status: "needs_improvement",
    score: 40,
    measuredValue: Math.round(coefficientOfVariation),
    measuredUnit: "%",
    message: "Your repetition durations vary considerably.",
    recommendation: "Focus on maintaining a controlled, repeatable pace.",
  };
}

function assessRepDuration(
  reps: RepMeasurement[]
): TechniqueCriterion {
  if (reps.length === 0) {
    return {
      name: "Rep duration",
      status: "cannot_assess",
      score: null,
      message: "No completed repetitions were available.",
      recommendation: "Complete a repetition to measure its duration.",
    };
  }

  const validDurations = reps
    .map((rep) => rep.durationMs)
    .filter(
      (duration) =>
        Number.isFinite(duration) && duration > 0
    );

  if (validDurations.length === 0) {
    return {
      name: "Rep duration",
      status: "cannot_assess",
      score: null,
      message: "Valid repetition durations were unavailable.",
      recommendation: "Record complete repetitions.",
    };
  }

  const averageDuration =
    validDurations.reduce((sum, duration) => sum + duration, 0) /
    validDurations.length;

  const averageDurationSeconds = averageDuration / 1000;

  if (
    averageDuration >= MIN_REP_DURATION_MS &&
    averageDuration <= MAX_REP_DURATION_MS
  ) {
    return {
      name: "Rep duration",
      status: "good",
      score: 100,
      measuredValue: Number(averageDurationSeconds.toFixed(2)),
      measuredUnit: "seconds",
      message: "Average repetition duration is within the configured range.",
      recommendation: "Continue using a controlled movement tempo.",
    };
  }

  return {
    name: "Rep duration",
    status: "needs_improvement",
    score: 60,
    measuredValue: Number(averageDurationSeconds.toFixed(2)),
    measuredUnit: "seconds",
    message:
      averageDuration < MIN_REP_DURATION_MS
        ? "Your repetitions may be too fast."
        : "Your repetitions are taking longer than the configured range.",
    recommendation:
      "Review your movement tempo and prioritize controlled repetitions.",
  };
}

function assessTorsoInclination(
  reps: RepMeasurement[]
): TechniqueCriterion {
  const validMeasurements = reps
    .map((rep) => rep.averageTorsoInclination)
    .filter(
      (angle): angle is number =>
        typeof angle === "number" &&
        Number.isFinite(angle) &&
        angle >= 0 &&
        angle <= 90
    );

  if (validMeasurements.length === 0) {
    return {
      name: "Torso inclination",
      status: "cannot_assess",
      score: null,
      message:
        "A reliable torso-inclination measurement was not available.",
      recommendation:
        "Ensure your shoulders and hips remain visible throughout the video.",
    };
  }

  const averageInclination =
    validMeasurements.reduce((sum, angle) => sum + angle, 0) /
    validMeasurements.length;

  return {
    name: "Torso inclination",
    status: "cannot_assess",
    score: null,
    measuredValue: Number(averageInclination.toFixed(1)),
    measuredUnit: "degrees",
    message:
      `Average measured torso inclination: ${averageInclination.toFixed(1)}°. ` +
      "This measurement is displayed for reference and is not assigned a pass/fail grade.",
    recommendation:
      "Review your torso position in the video. Appropriate inclination depends on your body proportions, squat style, and camera angle.",
  };
}

export function evaluateSquatTechnique(
  reps: RepMeasurement[]
): TechniqueAssessment {
  const criteria: TechniqueCriterion[] = [
    assessSquatDepth(reps),
    assessRepConsistency(reps),
    assessRepDuration(reps),
    assessTorsoInclination(reps),
  ];

  const scoredCriteria = criteria.filter(
    (criterion) => criterion.score !== null
  );

  const overallScore =
    scoredCriteria.length > 0
      ? Math.round(
          scoredCriteria.reduce(
            (sum, criterion) => sum + (criterion.score ?? 0),
            0
          ) / scoredCriteria.length
        )
      : null;

  const needsImprovement = criteria.some(
    (criterion) => criterion.status === "needs_improvement"
  );

  const summary =
    overallScore === null
      ? "There is not enough measurement data to calculate an overall score."
      : needsImprovement
        ? "Some areas of your squat technique may need improvement."
        : "Your measured squat indicators look good.";

  const recommendations = criteria
    .filter(
      (criterion) => criterion.status !== "good"
    )
    .map((criterion) => criterion.recommendation);

  return {
    overallScore,
    totalReps: reps.length,
    criteria,
    summary,
    recommendations,
    createdAt: new Date().toISOString(),
  };
}
