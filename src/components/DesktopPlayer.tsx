import React, { memo } from "react";

import Artwork from "./Artwork";
import SeekBar from "./SeekBar";
import TimeDisplay from "./TimeDisplay";
import PlaybackControls from "./PlaybackControls";

export interface DesktopPlayerProps {
  title: string;
  artist: string;
  album?: string;

  artwork?: string | null;

  isPlaying: boolean;

  position: number;
  duration: number;
  buffered?: number;

  shuffle: boolean;
  repeat: boolean;

  loading?: boolean;

  onSeekStart?: () => void;
  onSeek?: (value: number) => void;
  onSeekEnd?: (value: number) => void;

  onPrevious: () => void;
  onPlayPause: () => void;
  onNext: () => void;

  onShuffle: () => void;
  onRepeat: () => void;

  className?: string;
}

function DesktopPlayer({
  title,
  artist,
  album,

  artwork,

  isPlaying,

  position,
  duration,
  buffered = 0,

  shuffle,
  repeat,

  loading = false,

  onSeekStart,
  onSeek,
  onSeekEnd,

  onPrevious,
  onPlayPause,
  onNext,

  onShuffle,
  onRepeat,

  className = "",
}: DesktopPlayerProps) {
  return (
    <div className={`lumi-desktop-player ${className}`}>

      <div className="lumi-desktop-artwork">

        <Artwork
          src={artwork}
          title={title}
          size={380}
          loading={loading}
        />

      </div>

      <div className="lumi-desktop-content">

        <div className="lumi-song-details">

          <h1>{title}</h1>

          <h2>{artist}</h2>

          {album && (
            <p>{album}</p>
          )}

        </div>

        <SeekBar
          value={position}
          duration={duration}
          buffered={buffered}
          onSeekStart={onSeekStart}
          onSeek={onSeek}
          onSeekEnd={onSeekEnd}
        />

        <TimeDisplay
          currentTime={position}
          duration={duration}
          showRemaining
        />

        <PlaybackControls
          isPlaying={isPlaying}
          shuffle={shuffle}
          repeat={repeat}
          onPrevious={onPrevious}
          onPlayPause={onPlayPause}
          onNext={onNext}
          onShuffle={onShuffle}
          onRepeat={onRepeat}
        />

      </div>

    </div>
  );
}

export default memo(DesktopPlayer);