import React, { memo } from "react";

export interface PlaybackControlsProps {
  isPlaying: boolean;

  shuffle: boolean;
  repeat: boolean;

  disabled?: boolean;

  size?: number;

  onPrevious: () => void;
  onPlayPause: () => void;
  onNext: () => void;

  onShuffle: () => void;
  onRepeat: () => void;

  className?: string;
}

function PlaybackControls({
  isPlaying,

  shuffle,
  repeat,

  disabled = false,

  size = 56,

  onPrevious,
  onPlayPause,
  onNext,

  onShuffle,
  onRepeat,

  className = "",
}: PlaybackControlsProps) {
  const icon = size * 0.42;

  return (
    <div
      className={`lumi-controls ${className}`}
    >
      <button
        className={`lumi-icon-button ${
          shuffle ? "active" : ""
        }`}
        disabled={disabled}
        onClick={onShuffle}
        title="Shuffle"
      >
        🔀
      </button>

      <button
        className="lumi-icon-button"
        disabled={disabled}
        onClick={onPrevious}
        title="Previous"
      >
        ⏮
      </button>

      <button
        className="lumi-play-button"
        disabled={disabled}
        onClick={onPlayPause}
        title={isPlaying ? "Pause" : "Play"}
        style={{
          width: size,
          height: size,
          fontSize: icon,
        }}
      >
        {isPlaying ? "❚❚" : "▶"}
      </button>

      <button
        className="lumi-icon-button"
        disabled={disabled}
        onClick={onNext}
        title="Next"
      >
        ⏭
      </button>

      <button
        className={`lumi-icon-button ${
          repeat ? "active" : ""
        }`}
        disabled={disabled}
        onClick={onRepeat}
        title="Repeat"
      >
        🔁
      </button>
    </div>
  );
}

export default memo(PlaybackControls);