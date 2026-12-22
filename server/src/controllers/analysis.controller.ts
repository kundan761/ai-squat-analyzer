import type { Request, Response } from "express";
import { z } from "zod";

import { assessRepetition } from "../services/assessment.service";
import { evaluateSquatTechnique } from "../services/techniqueAssessment.service";

import {
  saveAssessment,
  getAssessment,
  getAllAssessments,
} from "../services/assessmentStorage.service";

import { SquatAssessment } from "../types/assessment.types";

const repSchema = z.object({
  repNumber: z.number().int().positive(),
  minimumKneeAngle: z.number().min(0).max(180),
  maximumKneeAngle: z.number().min(0).max(180),
  durationMs: z.number().nonnegative(),
  kneeSide: z.enum(["left", "right"]),
  startTimeMs: z.number().nonnegative(),
  endTimeMs: z.number().nonnegative(),
  minimumTorsoInclination: z.number().min(0).max(90).nullable().optional(),
  maximumTorsoInclination: z.number().min(0).max(90).nullable().optional(),
  averageTorsoInclination: z.number().min(0).max(90).nullable().optional(),
});

const analysisSchema = z.object({
  reps: z.array(repSchema),
});

const videoIdSchema = z.string().uuid();

export async function analyzeVideo(req: Request, res: Response) {
  const { videoId } = req.params;

  const validVideoId = videoIdSchema.safeParse(videoId);

  if (!validVideoId.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid video ID.",
    });
  }

  const validation = analysisSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid analysis data.",
      errors: validation.error.flatten(),
    });
  }

  try {
    const { reps } = validation.data;

    // 1. Assess each repetition individually.
    const assessments = reps.map((rep) => assessRepetition(rep));

    // 2. Evaluate overall squat technique.
    const techniqueAssessment = evaluateSquatTechnique(reps);

    // 3. Create the complete analysis report.
    const analysis = {
      videoId,
      totalReps: reps.length,

      // Overall score from assessable technique criteria.
      overallScore: techniqueAssessment.overallScore,

      // Existing individual repetition assessments.
      assessments,

      // New overall technique assessment.
      techniqueAssessment,

      summary: techniqueAssessment.summary,

      createdAt: new Date().toISOString(),
    } as unknown as SquatAssessment;

    // 4. Save the complete report to JSON storage.
    await saveAssessment(analysis);

    // 5. Return the report to the frontend.
    return res.status(200).json({
      success: true,
      message: "Squat technique assessment generated successfully.",
      analysis,
    });
  } catch (error) {
    console.error("Assessment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate or save assessment.",
    });
  }
}

// Retrieve a previously saved assessment.
export async function getVideoAssessment(req: Request, res: Response) {
  const { videoId } = req.params;

  const validVideoId = videoIdSchema.safeParse(videoId);

  if (!validVideoId.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid video ID.",
    });
  }

  try {
    const assessment = await getAssessment(videoId as string);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "No saved assessment found for this video.",
      });
    }

    return res.status(200).json({
      success: true,
      analysis: assessment,
    });
  } catch (error) {
    console.error("Assessment retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assessment.",
    });
  }
}

// Retrieve assessment history.
export async function getAllVideoAssessments(req: Request, res: Response) {
  try {
    const assessments = await getAllAssessments();

    const history = assessments.map((assessment) => ({
      videoId: assessment.videoId,
      totalReps: assessment.totalReps,
      overallScore: assessment.overallScore,
      summary: assessment.summary,
      createdAt: assessment.createdAt,
    }));

    return res.status(200).json({
      success: true,
      total: history.length,
      history,
    });
  } catch (error) {
    console.error("Assessment history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assessment history.",
    });
  }
}
