
import { useEffect, useMemo, useState } from "react";

import type { RepStatistics } from "../services/repDetector";

import "./RepTimeline.css";

interface RepTimelineProps {
  video: HTMLVideoElement | null;
  reps: RepStatistics[];
}

export default function RepTimeline({
  video,
  reps,
}: RepTimelineProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedRep, setSelectedRep] = useState<number | null>(null);

  useEffect(() => {
    if (!video) {
      setDuration(0);
      setCurrentTime(0);
      setSelectedRep(null);
      return;
    }

    const updateDuration = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };

    const updateTime = () => {
      setCurrentTime(
        Math.min(video.currentTime, duration || video.currentTime)
      );
    };

    updateDuration();
    updateTime();

    video.addEventListener("loadedmetadata", updateDuration);
    video.addEventListener("durationchange", updateDuration);
    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("seeked", updateTime);

    return () => {
      video.removeEventListener("loadedmetadata", updateDuration);
      video.removeEventListener("durationchange", updateDuration);
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("seeked", updateTime);
    };
  }, [video, duration]);

  const validReps = useMemo(() => {
    if (!duration || !Number.isFinite(duration)) return [];

    const durationMs = duration * 1000;

    return reps.filter((rep) => {
      return (
        Number.isFinite(rep.startTimeMs) &&
        Number.isFinite(rep.endTimeMs) &&
        rep.startTimeMs >= 0 &&
        rep.endTimeMs > rep.startTimeMs &&
        rep.startTimeMs < durationMs &&
        rep.endTimeMs <= durationMs + 50
      );
    });
  }, [reps, duration]);

  const selectedRepetition = validReps.find(
    (rep) => rep.repNumber === selectedRep
  );

  useEffect(() => {
    if (!video || !selectedRepetition) return;

    const stopAtEnd = () => {
      const endSeconds = selectedRepetition.endTimeMs / 1000;

      if (video.currentTime >= endSeconds) {
        video.pause();
        video.currentTime = endSeconds;
        setCurrentTime(endSeconds);
        setSelectedRep(null);
      }
    };

    video.addEventListener("timeupdate", stopAtEnd);

    return () => {
      video.removeEventListener("timeupdate", stopAtEnd);
    };
  }, [video, selectedRepetition]);

  const jumpToRep = (rep: RepStatistics) => {
    if (!video) return;

    const startSeconds = rep.startTimeMs / 1000;

    setSelectedRep(rep.repNumber);
    video.currentTime = startSeconds;
    setCurrentTime(startSeconds);

    video.play().catch((error) => {
      console.error("Unable to play repetition:", error);
    });
  };

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(
      Math.max(0, milliseconds) / 1000
    );

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;
  };

  const playheadPosition =
    duration > 0
      ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
      : 0;

  return (
    <div className="rep-timeline">
      <div className="rep-timeline-header">
        <h3>Repetition Timeline</h3>
        <span>{validReps.length} repetitions detected</span>
      </div>

      {!video || duration <= 0 ? (
        <p className="timeline-empty">
          Waiting for video duration...
        </p>
      ) : validReps.length === 0 ? (
        <p className="timeline-empty">
          No completed repetitions detected yet. Play the video to detect repetitions.
        </p>
      ) : (
        <>
          <div className="timeline-time-labels">
            <span>00:00</span>
            <span>{formatTime(duration * 1000)}</span>
          </div>

          <div className="timeline-track">
            {validReps.map((rep) => {
              const left =
                (rep.startTimeMs / (duration * 1000)) * 100;

              const width =
                ((rep.endTimeMs - rep.startTimeMs) /
                  (duration * 1000)) *
                100;

              return (
                <button
                  key={`${rep.repNumber}-${rep.startTimeMs}`}
                  type="button"
                  className={`timeline-segment ${
                    selectedRep === rep.repNumber ? "active" : ""
                  }`}
                  style={{
                    left: `${left}%`,
                    width: `${Math.max(0, Math.min(width, 100 - left))}%`,
                  }}
                  title={`Rep ${rep.repNumber}: ${formatTime(
                    rep.startTimeMs
                  )} - ${formatTime(rep.endTimeMs)}`}
                  onClick={() => jumpToRep(rep)}
                />
              );
            })}

            <div
              className="timeline-playhead"
              style={{ left: `${playheadPosition}%` }}
            />
          </div>

          <div className="timeline-current-time">
            <span>Current: {formatTime(currentTime * 1000)}</span>
            <span>Duration: {formatTime(duration * 1000)}</span>
          </div>

          <div className="rep-list">
            {validReps.map((rep) => (
              <button
                type="button"
                key={`${rep.repNumber}-${rep.startTimeMs}`}
                className={`rep-timeline-card ${
                  selectedRep === rep.repNumber ? "selected" : ""
                }`}
                onClick={() => jumpToRep(rep)}
              >
                <div className="rep-card-info">
                  <strong>Rep {rep.repNumber}</strong>

                  <span className="rep-time-range">
                    {formatTime(rep.startTimeMs)}
                    <span className="rep-time-separator">→</span>
                    {formatTime(rep.endTimeMs)}
                  </span>
                </div>

                <span className="rep-duration">
                  {(rep.durationMs / 1000).toFixed(2)}s
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
