export interface RepStatistics {
  repNumber: number;
  minimumKneeAngle: number;
  maximumKneeAngle: number;
  durationMs: number;
  kneeSide: "left" | "right";
  startTimeMs: number;
  endTimeMs: number;
  minimumTorsoInclination?: number | null;
  maximumTorsoInclination?: number | null;
  averageTorsoInclination?: number | null;
}