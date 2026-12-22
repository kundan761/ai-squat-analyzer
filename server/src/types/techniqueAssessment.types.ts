
export type AssessmentStatus =
  | "good"
  | "needs_improvement"
  | "cannot_assess";

export interface RepMeasurement {
  repNumber: number;
  minimumKneeAngle: number;
  maximumKneeAngle: number;
  durationMs: number;
  startTimeMs: number;
  endTimeMs: number;
}

export interface TechniqueCriterion {
  name: string;
  status: AssessmentStatus;
  score: number | null;
  message: string;
  recommendation: string;
  measuredValue?: number;
}

export interface TechniqueAssessment {
  overallScore: number | null;
  totalReps: number;
  criteria: TechniqueCriterion[];
  summary: string;
  recommendations: string[];
  createdAt: string;
}
