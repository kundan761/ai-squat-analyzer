
import type { SquatAngles } from "./angleCalculator";

export type SquatPhase =
  | "standing"
  | "descending"
  | "bottom"
  | "ascending"
  | "unknown";

export type KneeSide = "left" | "right" | "none";
export type RepKneeSide = "left" | "right";

export interface RepStatistics {
  repNumber: number;
  minimumKneeAngle: number;
  maximumKneeAngle: number;
  durationMs: number;
  kneeSide: RepKneeSide;
  startTimeMs: number;
  endTimeMs: number;
  minimumTorsoInclination: number | null;
  maximumTorsoInclination: number | null;
  averageTorsoInclination: number | null;
}

export interface RepDetectionResult {
  repCount: number;
  phase: SquatPhase;
  kneeAngle: number | null;
  selectedSide: KneeSide;
  completedRep: RepStatistics | null;
  lastRep: RepStatistics | null;
}

const SMOOTHING_WINDOW = 5;
const STANDING_THRESHOLD = 150;
const MIN_SQUAT_DEPTH_ANGLE = 130;
const BOTTOM_THRESHOLD = 115;
const ASCENT_THRESHOLD = 12;

export class RepDetector {
  private repCount = 0;
  private phase: SquatPhase = "unknown";

  private angleHistory: number[] = [];

  private lowestAngle = 180;
  private highestAngle = 0;

  private startTimeMs: number | null = null;
  private reachedBottom = false;

  private lockedSide: RepKneeSide | null = null;

  private repHistory: RepStatistics[] = [];

  private minimumTorsoInclination = Infinity;
  private maximumTorsoInclination = -Infinity;
  private torsoAngleTotal = 0;
  private torsoAngleCount = 0;

  private selectAvailableKnee(
    angles: SquatAngles
  ): { angle: number | null; side: KneeSide } {
    const left = angles.left.knee;
    const right = angles.right.knee;

    const leftValid =
      left !== null && Number.isFinite(left);

    const rightValid =
      right !== null && Number.isFinite(right);

    if (leftValid) {
      return { angle: left, side: "left" };
    }

    if (rightValid) {
      return { angle: right, side: "right" };
    }

    return { angle: null, side: "none" };
  }

  private selectLockedKnee(
    angles: SquatAngles
  ): number | null {
    if (this.lockedSide === null) {
      return null;
    }

    const angle =
      this.lockedSide === "left"
        ? angles.left.knee
        : angles.right.knee;

    if (angle === null || !Number.isFinite(angle)) {
      return null;
    }

    return angle;
  }

  private smoothAngle(angle: number): number {
    this.angleHistory.push(angle);

    if (this.angleHistory.length > SMOOTHING_WINDOW) {
      this.angleHistory.shift();
    }

    const total = this.angleHistory.reduce(
      (sum, value) => sum + value,
      0
    );

    return total / this.angleHistory.length;
  }

  private recordTorsoInclination(
    angle: number | null
  ): void {
    if (
      angle === null ||
      !Number.isFinite(angle) ||
      angle < 0 ||
      angle > 90
    ) {
      return;
    }

    this.minimumTorsoInclination = Math.min(
      this.minimumTorsoInclination,
      angle
    );

    this.maximumTorsoInclination = Math.max(
      this.maximumTorsoInclination,
      angle
    );

    this.torsoAngleTotal += angle;
    this.torsoAngleCount++;
  }

  private resetCurrentRep(): void {
    this.lowestAngle = 180;
    this.highestAngle = 0;

    this.startTimeMs = null;
    this.reachedBottom = false;
    this.lockedSide = null;

    this.minimumTorsoInclination = Infinity;
    this.maximumTorsoInclination = -Infinity;
    this.torsoAngleTotal = 0;
    this.torsoAngleCount = 0;
  }

  private getLastRep(): RepStatistics | null {
    if (this.repHistory.length === 0) {
      return null;
    }

    return this.repHistory[this.repHistory.length - 1];
  }

  private completeRep(
    timestampMs: number
  ): RepStatistics | null {
    if (
      this.startTimeMs === null ||
      this.lockedSide === null
    ) {
      return null;
    }

    const hasTorsoMeasurements =
      this.torsoAngleCount > 0;

    const completedRep: RepStatistics = {
      repNumber: this.repCount + 1,

      minimumKneeAngle: Math.round(this.lowestAngle),
      maximumKneeAngle: Math.round(this.highestAngle),

      durationMs: Math.max(
        0,
        timestampMs - this.startTimeMs
      ),

      kneeSide: this.lockedSide,
      startTimeMs: this.startTimeMs,
      endTimeMs: timestampMs,

      minimumTorsoInclination: hasTorsoMeasurements
        ? Number(this.minimumTorsoInclination.toFixed(2))
        : null,

      maximumTorsoInclination: hasTorsoMeasurements
        ? Number(this.maximumTorsoInclination.toFixed(2))
        : null,

      averageTorsoInclination: hasTorsoMeasurements
        ? Number(
            (
              this.torsoAngleTotal /
              this.torsoAngleCount
            ).toFixed(2)
          )
        : null,
    };

    this.repCount++;
    this.repHistory.push(completedRep);

    return completedRep;
  }

  update(
    angles: SquatAngles,
    timestampMs: number,
    torsoInclination: number | null = null
  ): RepDetectionResult {
    if (!Number.isFinite(timestampMs)) {
      return {
        repCount: this.repCount,
        phase: this.phase,
        kneeAngle: null,
        selectedSide: this.lockedSide ?? "none",
        completedRep: null,
        lastRep: this.getLastRep(),
      };
    }

    let rawAngle: number | null;
    let selectedSide: KneeSide;

    if (this.lockedSide !== null) {
      rawAngle = this.selectLockedKnee(angles);
      selectedSide =
        rawAngle === null ? "none" : this.lockedSide;
    } else {
      const selected = this.selectAvailableKnee(angles);
      rawAngle = selected.angle;
      selectedSide = selected.side;
    }

    if (rawAngle === null) {
      return {
        repCount: this.repCount,
        phase: this.phase,
        kneeAngle: null,
        selectedSide: "none",
        completedRep: null,
        lastRep: this.getLastRep(),
      };
    }

    const kneeAngle = this.smoothAngle(rawAngle);

    let completedRep: RepStatistics | null = null;

    if (this.phase === "unknown") {
      if (kneeAngle >= STANDING_THRESHOLD) {
        this.phase = "standing";
      }

      return {
        repCount: this.repCount,
        phase: this.phase,
        kneeAngle: Math.round(kneeAngle),
        selectedSide,
        completedRep: null,
        lastRep: this.getLastRep(),
      };
    }

    switch (this.phase) {
      case "standing": {
        if (kneeAngle < STANDING_THRESHOLD) {
          this.phase = "descending";

          this.lockedSide =
            selectedSide === "left" ||
            selectedSide === "right"
              ? selectedSide
              : null;

          this.startTimeMs = timestampMs;

          this.lowestAngle = kneeAngle;
          this.highestAngle = kneeAngle;
          this.reachedBottom = false;
        }

        break;
      }

      case "descending": {
        this.lowestAngle = Math.min(
          this.lowestAngle,
          kneeAngle
        );

        this.highestAngle = Math.max(
          this.highestAngle,
          kneeAngle
        );

        if (kneeAngle <= BOTTOM_THRESHOLD) {
          this.reachedBottom = true;
          this.phase = "bottom";
        } else if (
          kneeAngle >= STANDING_THRESHOLD &&
          this.lowestAngle <= MIN_SQUAT_DEPTH_ANGLE
        ) {
          completedRep = this.completeRep(timestampMs);

          this.phase = "standing";
          this.resetCurrentRep();
        }

        break;
      }

      case "bottom": {
        this.lowestAngle = Math.min(
          this.lowestAngle,
          kneeAngle
        );

        this.highestAngle = Math.max(
          this.highestAngle,
          kneeAngle
        );

        if (
          kneeAngle >=
          this.lowestAngle + ASCENT_THRESHOLD
        ) {
          this.phase = "ascending";
        }

        break;
      }

      case "ascending": {
        this.lowestAngle = Math.min(
          this.lowestAngle,
          kneeAngle
        );

        this.highestAngle = Math.max(
          this.highestAngle,
          kneeAngle
        );

        if (kneeAngle >= STANDING_THRESHOLD) {
          if (
            this.reachedBottom ||
            this.lowestAngle <= MIN_SQUAT_DEPTH_ANGLE
          ) {
            completedRep = this.completeRep(timestampMs);
          }

          this.phase = "standing";
          this.resetCurrentRep();
        }

        break;
      }
    }

    // Record torso measurements only during an active repetition.
    if (
      this.lockedSide !== null &&
      this.startTimeMs !== null &&
      (
        this.phase === "descending" ||
        this.phase === "bottom" ||
        this.phase === "ascending"
      )
    ) {
      this.recordTorsoInclination(torsoInclination);
    }

    return {
      repCount: this.repCount,
      phase: this.phase,
      kneeAngle: Math.round(kneeAngle),
      selectedSide,
      completedRep,
      lastRep: this.getLastRep(),
    };
  }

  getHistory(): RepStatistics[] {
    return [...this.repHistory];
  }

  reset(): void {
    this.repCount = 0;
    this.phase = "unknown";
    this.angleHistory = [];

    this.resetCurrentRep();
    this.repHistory = [];
  }
}
