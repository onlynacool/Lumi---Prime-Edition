import { ListMusic, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { LumiSong } from '../../types';
import ArtThumb from '../artwork/ArtThumb';

type Props = {
  song: LumiSong;
  currentCover: string | null;
  defaultArts: string[];
  progress: number;
  duration: number;
  isPlaying: boolean;
  brandBg: string;
  onOpenNowPlaying: () => void;
  onOpenQueue: () => void;
  onPrevious: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onSeek: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function MiniPlayer({
  song,
  currentCover,
  defaultArts,
  progress,
  duration,
  isPlaying,
  brandBg,
  onOpenNowPlaying,
  onOpenQueue,
  onPrevious,
  onTogglePlay,
  onNext,
  onSeek,
}: Props) {
  const percent = duration ? (progress / duration) * 100 : 0;

  return (
    <div onClick={onOpenNowPlaying} className="relative h-[80px] bg-[#090e12] border-t border-white/5 flex items-center px-4 cursor-pointer z-40 animate-in slide-in-from-bottom duration-500">
      <div className="absolute top-0 left-0 right-0 z-30 group" onClick={(e) => e.stopPropagation()}>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={Math.min(progress, duration || 100)}
          onChange={onSeek}
          aria-label="Seek through current song"
          className="lumi-mini-seek accent-cyan-300 block w-full h-1 appearance-none cursor-pointer bg-transparent"
          style={{ background: `linear-gradient(to right, #22d3ee 0%, #22d3ee ${percent}%, #27272a ${percent}%, #27272a 100%)` }}
        />
      </div>

      <button title="Open Now Playing" className="flex items-center gap-3 flex-1 overflow-hidden text-left">
        <ArtThumb cover={song.cover || currentCover} songId={song.id} defaultArts={defaultArts} className="w-14 h-14 rounded-xl object-cover shadow-lg border border-white/5 flex-shrink-0" />
        <div className="truncate">
          <h4 className="text-sm font-bold truncate pr-4">{song.title}</h4>
          <p className="text-xs text-zinc-400 font-medium truncate">{song.artist}</p>
        </div>
      </button>

      <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
        <button onClick={onOpenQueue} className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-500 hover:text-white hover:bg-white/5 transition-all active:scale-95" title="Queue">
          <ListMusic size={21} />
        </button>
        <div className="w-px h-8 bg-white/10 mx-1" />
        <button onClick={onPrevious} className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-300 hover:text-white hover:bg-white/5 transition-all active:scale-90" title="Previous song">
          <SkipBack size={21} fill="currentColor" />
        </button>
        <button onClick={onTogglePlay} className={`w-12 h-12 rounded-full flex items-center justify-center ${brandBg} text-black shadow-[0_8px_24px_rgba(34,211,238,0.12)] hover:scale-105 active:scale-95 transition-transform`} title={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-0.5" />}
        </button>
        <button onClick={onNext} className="w-10 h-10 flex items-center justify-center rounded-full text-zinc-300 hover:text-white hover:bg-white/5 transition-all active:scale-90" title="Next song">
          <SkipForward size={21} fill="currentColor" />
        </button>
      </div>
    </div>
  );
}
