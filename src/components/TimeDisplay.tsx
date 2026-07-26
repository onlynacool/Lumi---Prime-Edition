import React, { memo } from "react";

export interface TimeDisplayProps {
  currentTime: number;
  duration: number;
  showRemaining?: boolean;
  className?: string;
}

function formatTime(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) {
    return "00:00";
  }

  const totalSeconds = Math.floor(ms / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }

  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

function TimeDisplay({
  currentTime,
  duration,
  showRemaining = false,
  className = "",
}: TimeDisplayProps) {
  const remaining = Math.max(duration - currentTime, 0);

  return (
    <div className={`lumi-time-display ${className}`}>
      <span className="lumi-current-time">
        {formatTime(currentTime)}
      </span>

      <span className="lumi-time-separator" />

      <span className="lumi-duration">
        {showRemaining
          ? `-${formatTime(remaining)}`
          : formatTime(duration)}
      </span>
    </div>
  );
}

export default memo(TimeDisplay);