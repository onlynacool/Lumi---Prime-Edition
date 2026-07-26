import React, { memo } from "react";

import Artwork from "./Artwork";
import PlaybackControls from "./PlaybackControls";
import VolumeSlider from "./VolumeSlider";

export interface MiniPlayerProps {
  title: string;
  artist: string;

  artwork?: string | null;

  isPlaying: boolean;

  volume: number;
  muted: boolean;

  shuffle: boolean;
  repeat: boolean;

  onPrevious: () => void;
  onPlayPause: () => void;
  onNext: () => void;

  onShuffle: () => void;
  onRepeat: () => void;

  onVolumeChange: (value: number) => void;
  onMuteToggle: () => void;

  className?: string;
}

function MiniPlayer({
  title,
  artist,
  artwork,

  isPlaying,

  volume,
  muted,

  shuffle,
  repeat,

  onPrevious,
  onPlayPause,
  onNext,

  onShuffle,
  onRepeat,

  onVolumeChange,
  onMuteToggle,

  className = "",
}: MiniPlayerProps) {
  return (
    <footer
      className={`lumi-mini-player ${className}`}
    >
      <div className="lumi-mini-left">

        <Artwork
          src={artwork}
          size={62}
          radius={12}
          animated={false}
        />

        <div className="lumi-mini-info">

          <h3>{title}</h3>

          <p>{artist}</p>

        </div>

      </div>

      <div className="lumi-mini-center">

        <PlaybackControls
          isPlaying={isPlaying}

          shuffle={shuffle}
          repeat={repeat}

          size={52}

          onPrevious={onPrevious}
          onPlayPause={onPlayPause}
          onNext={onNext}

          onShuffle={onShuffle}
          onRepeat={onRepeat}
        />

      </div>

      <div className="lumi-mini-right">

        <VolumeSlider
          volume={volume}
          muted={muted}
          onChange={onVolumeChange}
          onMuteToggle={onMuteToggle}
        />

      </div>
    </footer>
  );
}

export default memo(MiniPlayer);