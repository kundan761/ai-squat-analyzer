
export interface PosePoint {
  x: number;
  y: number;
  visibility?: number;
}

export interface JointAngles {
  knee: number | null;
  hip: number | null;
  ankle: number | null;
}

export interface SquatAngles {
  left: JointAngles;
  right: JointAngles;
}

const VISIBILITY_THRESHOLD = 0.5;

const emptyAngles: JointAngles = {
  knee: null,
  hip: null,
  ankle: null,
};

export function calculateAngle(
  a: PosePoint,
  b: PosePoint,
  c: PosePoint
): number {
  const vectorAB = {
    x: a.x - b.x,
    y: a.y - b.y,
  };

  const vectorCB = {
    x: c.x - b.x,
    y: c.y - b.y,
  };

  const dotProduct =
    vectorAB.x * vectorCB.x +
    vectorAB.y * vectorCB.y;

  const magnitudeAB = Math.hypot(
    vectorAB.x,
    vectorAB.y
  );

  const magnitudeCB = Math.hypot(
    vectorCB.x,
    vectorCB.y
  );

  if (magnitudeAB === 0 || magnitudeCB === 0) {
    return NaN;
  }

  const cosine = Math.max(
    -1,
    Math.min(
      1,
      dotProduct / (magnitudeAB * magnitudeCB)
    )
  );

  return Math.round(
    Math.acos(cosine) * (180 / Math.PI)
  );
}

function isVisible(
  point: PosePoint | undefined
): point is PosePoint {
  return (
    point !== undefined &&
    Number.isFinite(point.x) &&
    Number.isFinite(point.y) &&
    (point.visibility ?? 1) >= VISIBILITY_THRESHOLD
  );
}

function toPixelCoordinates(
  point: PosePoint,
  width: number,
  height: number
): PosePoint {
  return {
    x: point.x * width,
    y: point.y * height,
    visibility: point.visibility,
  };
}

export function calculateSquatAngles(
  landmarks: PosePoint[],
  width: number,
  height: number
): SquatAngles {
  if (
    width <= 0 ||
    height <= 0 ||
    landmarks.length < 33
  ) {
    return {
      left: { ...emptyAngles },
      right: { ...emptyAngles },
    };
  }

  const points = landmarks.map((point) =>
    toPixelCoordinates(point, width, height)
  );

  function getSideAngles(
    shoulderIndex: number,
    hipIndex: number,
    kneeIndex: number,
    ankleIndex: number,
    footIndex: number
  ): JointAngles {
    const shoulder = points[shoulderIndex];
    const hip = points[hipIndex];
    const knee = points[kneeIndex];
    const ankle = points[ankleIndex];
    const foot = points[footIndex];

    const kneeAngle =
      isVisible(hip) &&
      isVisible(knee) &&
      isVisible(ankle)
        ? calculateAngle(hip, knee, ankle)
        : null;

    const hipAngle =
      isVisible(shoulder) &&
      isVisible(hip) &&
      isVisible(knee)
        ? calculateAngle(shoulder, hip, knee)
        : null;

    const ankleAngle =
      isVisible(knee) &&
      isVisible(ankle) &&
      isVisible(foot)
        ? calculateAngle(knee, ankle, foot)
        : null;

    return {
      knee:
        kneeAngle !== null && Number.isFinite(kneeAngle)
          ? kneeAngle
          : null,

      hip:
        hipAngle !== null && Number.isFinite(hipAngle)
          ? hipAngle
          : null,

      ankle:
        ankleAngle !== null && Number.isFinite(ankleAngle)
          ? ankleAngle
          : null,
    };
  }

  return {
    left: getSideAngles(11, 23, 25, 27, 31),
    right: getSideAngles(12, 24, 26, 28, 32),
  };
}

/**
 * Calculates torso inclination relative to vertical.
 * Uses shoulder and hip midpoints.
 * Returns null if the landmarks are not reliable.
 */
export function calculateTorsoInclination(
  landmarks: PosePoint[],
  width: number,
  height: number
): number | null {
  if (
    width <= 0 ||
    height <= 0 ||
    landmarks.length < 33
  ) {
    return null;
  }

  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];

  if (
    !isVisible(leftShoulder) ||
    !isVisible(rightShoulder) ||
    !isVisible(leftHip) ||
    !isVisible(rightHip)
  ) {
    return null;
  }

  const shoulderX =
    ((leftShoulder.x + rightShoulder.x) / 2) * width;

  const shoulderY =
    ((leftShoulder.y + rightShoulder.y) / 2) * height;

  const hipX =
    ((leftHip.x + rightHip.x) / 2) * width;

  const hipY =
    ((leftHip.y + rightHip.y) / 2) * height;

  const deltaX = shoulderX - hipX;
  const deltaY = hipY - shoulderY;

  if (deltaY <= 0) {
    return null;
  }

  const angle =
    Math.atan2(Math.abs(deltaX), deltaY) *
    (180 / Math.PI);

  return Number.isFinite(angle)
    ? Number(angle.toFixed(2))
    : null;
}
