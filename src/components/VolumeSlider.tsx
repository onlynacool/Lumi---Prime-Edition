import React, { memo } from "react";

export interface VolumeSliderProps {
  volume: number;
  muted?: boolean;
  disabled?: boolean;

  onChange: (volume: number) => void;
  onMuteToggle?: () => void;

  className?: string;
}

function VolumeSlider({
  volume,
  muted = false,
  disabled = false,
  onChange,
  onMuteToggle,
  className = "",
}: VolumeSliderProps) {
  return (
    <div className={`lumi-volume ${className}`}>
      <button
        className="lumi-volume-button"
        disabled={disabled}
        onClick={onMuteToggle}
        title={muted ? "Unmute" : "Mute"}
      >
        {muted ? "🔇" : "🔊"}
      </button>

      <input
        className="lumi-volume-slider"
        type="range"
        min={0}
        max={100}
        value={Math.round(volume * 100)}
        disabled={disabled}
        onChange={(e) =>
          onChange(Number(e.target.value) / 100)
        }
      />
    </div>
  );
}

export default memo(VolumeSlider);