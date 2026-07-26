import React, { memo } from "react";
import type { LumiSong } from "../types";
import SongRow from "./SongRow";

export interface QueueSidebarProps {
  open: boolean;
  songs: LumiSong[];
  currentIndex: number;
  isPlaying: boolean;
  onClose: () => void;
  onPlaySong: (songs: LumiSong[], index: number) => void;
}

function format(ms:number){
  const s=Math.floor(ms/1000);
  const m=Math.floor(s/60);
  const ss=s%60;
  return `${m}:${ss.toString().padStart(2,"0")}`;
}

function QueueSidebar({
  open,
  songs,
  currentIndex,
  isPlaying,
  onClose,
  onPlaySong,
}: QueueSidebarProps){
  return(
    <aside className={`lumi-queue-sidebar ${open?"open":""}`}>
      <div className="lumi-queue-header">
        <h2>Queue</h2>
        <button onClick={onClose}>✕</button>
      </div>

      <div className="lumi-queue-list">
        {songs.length===0 ? (
          <div className="lumi-queue-empty">
            No songs in queue
          </div>
        ) : songs.map((song,index)=>(
          <SongRow
            key={song.id}
            title={song.title}
            artist={song.artist}
            artwork={song.cover}
            duration={format(song.durationMs)}
            active={index===currentIndex}
            playing={index===currentIndex && isPlaying}
            onClick={()=>onPlaySong(songs,index)}
          />
        ))}
      </div>
    </aside>
  );
}

export default memo(QueueSidebar);
