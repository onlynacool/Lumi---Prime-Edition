import React, { memo } from "react";
import Artwork from "./Artwork";

export interface SongRowProps {
  title: string;
  artist: string;
  artwork?: string | null;

  duration?: string;

  active?: boolean;
  playing?: boolean;

  onClick?: () => void;

  className?: string;
}

function SongRow({
  title,
  artist,
  artwork,

  duration,

  active = false,
  playing = false,

  onClick,

  className = "",
}: SongRowProps) {
  return (
    <div
      className={`lumi-song-row ${
        active ? "active" : ""
      } ${className}`}
      onClick={onClick}
    >
      <Artwork
        src={artwork}
        size={58}
        radius={10}
        animated={false}
      />

      <div className="lumi-song-row-info">

        <div className="lumi-song-title">

          {title}

          {playing && (
            <span className="lumi-playing-indicator">
              ●
            </span>
          )}

        </div>

        <div className="lumi-song-artist">
          {artist}
        </div>

      </div>

      {duration && (
        <div className="lumi-song-duration">
          {duration}
        </div>
      )}
    </div>
  );
}

export default memo(SongRow);