
import type { Request, Response } from "express";
import { z } from "zod";

import { assessRepetition } from "../services/assessment.service";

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

    const assessments = reps.map((rep) =>
      assessRepetition(rep)
    );

    const assessable = assessments.filter(
      (assessment) =>
        assessment.overallStatus !== "cannot_assess"
    );

    const goodCount = assessable.filter(
      (assessment) =>
        assessment.overallStatus === "good"
    ).length;

    const overallScore =
      assessable.length > 0
        ? Math.round(
            (goodCount / assessable.length) * 100
          )
        : null;

    const summary =
      assessments.length === 0
        ? "No completed repetitions were provided."
        : `${goodCount} of ${assessable.length} assessable repetitions passed the current checks.`;

    const analysis = {
      videoId,
      totalReps: reps.length,
      overallScore,
      assessments,
      summary,
      createdAt: new Date().toISOString(),
    } as unknown as SquatAssessment;

    // Save assessment to JSON storage.
    await saveAssessment(analysis);

    return res.status(200).json({
      success: true,
      message: "Assessment generated and saved successfully.",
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
export async function getVideoAssessment(
  req: Request,
  res: Response
) {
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

export async function getAllVideoAssessments(
  req: Request,
  res: Response
) {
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