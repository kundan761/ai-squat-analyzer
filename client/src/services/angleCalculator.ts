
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

/**
 * Calculates the angle at point B formed by points A-B-C.
 * Returns an angle between 0 and 180 degrees.
 */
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

/**
 * Checks whether a landmark is sufficiently visible.
 */
function isVisible(
  point: PosePoint | undefined
): point is PosePoint {
  return (
    point !== undefined &&
    (point.visibility ?? 1) >= VISIBILITY_THRESHOLD
  );
}

/**
 * Converts normalized coordinates into pixel coordinates.
 */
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

/**
 * Calculates knee, hip, and ankle angles for both sides.
 *
 * MediaPipe landmark indexes:
 * Left: shoulder 11, hip 23, knee 25, ankle 27, foot 31
 * Right: shoulder 12, hip 24, knee 26, ankle 28, foot 32
 */
export function calculateSquatAngles(
  landmarks: PosePoint[],
  width: number,
  height: number
): SquatAngles {
  const emptyAngles: JointAngles = {
    knee: null,
    hip: null,
    ankle: null,
  };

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
