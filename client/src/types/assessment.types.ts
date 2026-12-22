export type AssessmentStatus =
  | "good"
  | "needs_improvement"
  | "cannot_assess";

export interface AssessmentMetric {
  name: string;
  value: number | null;
  unit: string;
  status: AssessmentStatus;
  message: string;
}

export interface RepAssessment {
  repNumber: number;
  overallStatus: AssessmentStatus;
  metrics: AssessmentMetric[];
  recommendations: string[];
}

export interface SquatAssessment {
  videoId: string;
  totalReps: number;
  overallScore: number | null;
  assessments: RepAssessment[];
  summary: string;
  createdAt: string;
}

export interface AssessmentApiResponse {
  success: boolean;
  analysis: SquatAssessment;
}