
import fs from "fs/promises";
import path from "path";

import type { SquatAssessment } from "../types/assessment.types";

const RESULTS_DIRECTORY = path.resolve(
  __dirname,
  "../../../storage/results"
);

async function ensureResultsDirectory(): Promise<void> {
  await fs.mkdir(RESULTS_DIRECTORY, { recursive: true });
}

export async function saveAssessment(
  assessment: SquatAssessment
): Promise<void> {
  await ensureResultsDirectory();

  const filePath = path.join(
    RESULTS_DIRECTORY,
    `${assessment.videoId}.json`
  );

  await fs.writeFile(
    filePath,
    JSON.stringify(assessment, null, 2),
    "utf-8"
  );
}

export async function getAssessment(
  videoId: string
): Promise<SquatAssessment | null> {
  await ensureResultsDirectory();

  const filePath = path.join(
    RESULTS_DIRECTORY,
    `${videoId}.json`
  );

  try {
    const fileContent = await fs.readFile(filePath, "utf-8");

    return JSON.parse(fileContent) as SquatAssessment;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return null;
    }

    throw error;
  }
}

export async function getAllAssessments(): Promise<SquatAssessment[]> {
  await ensureResultsDirectory();

  const files = await fs.readdir(RESULTS_DIRECTORY);

  const jsonFiles = files.filter((file) => file.endsWith(".json"));

  const assessments = await Promise.all(
    jsonFiles.map(async (file) => {
      const filePath = path.join(RESULTS_DIRECTORY, file);
      const fileContent = await fs.readFile(filePath, "utf-8");

      return JSON.parse(fileContent) as SquatAssessment;
    })
  );

  return assessments.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}