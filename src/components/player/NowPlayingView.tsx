import { ChevronDown, Disc3, ListMusic, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import type { LumiSong } from '../../types';
import ArtThumb from '../artwork/ArtThumb';
import { formatTime } from '../../utils';

type Props = {
  nextSong: LumiSong | null;
  song: LumiSong | null;
  position: number;
  total: number;
  currentCover: string | null;
  defaultArts: string[];
  isVinylMode: boolean;
  isPlaying: boolean;
  progress: number;
  duration: number;
  shuffleMode: boolean;
  repeatMode: number;
  brandBg: string;
  brandText: string;
  onClose: () => void;
  onOpenQueue: () => void;
  onToggleVinyl: () => void;
  onPrevious: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onSeek: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function NowPlayingView({
  nextSong,
  song: currentPlayingSong,
  position,
  total,
  currentCover,
  defaultArts,
  isVinylMode,
  isPlaying,
  progress,
  duration,
  shuffleMode,
  repeatMode,
  brandBg,
  brandText,
  onClose,
  onOpenQueue,
  onToggleVinyl,
  onPrevious,
  onTogglePlay,
  onNext,
  onToggleShuffle,
  onToggleRepeat,
  onSeek,
}: Props) {
  const percent = duration ? Math.min(100, progress / duration * 100) : 0;
  return (
      <div className="playing-stage fixed inset-0 z-50">
        {currentPlayingSong && (
          <div className="relative z-10 h-full min-h-0 flex flex-col">
            <header className="h-16 shrink-0 px-7 lg:px-10 flex items-center border-b border-white/5 bg-black/20">
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition-all"
                title="Close Now Playing"
              >
                <ChevronDown size={24} />
              </button>

              <div className="flex-1 min-w-0 text-center px-6">
                <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-400 font-black">Now Playing</p>
                <p className="text-xs font-bold text-zinc-300 truncate mt-1">
                  Track {position} of {total}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenQueue}
                  className="w-10 h-10 rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition-all"
                  title="Open queue"
                >
                  <ListMusic size={20} />
                </button>
                <button
                  onClick={onToggleVinyl}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${isVinylMode ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400' : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.07]'}`}
                  aria-pressed={isVinylMode} title="Toggle vinyl mode"
                >
                  <Disc3 size={20} />
                </button>
              </div>
            </header>

            <main className="flex-1 min-h-0 overflow-y-auto">
              <div className="min-h-full max-w-[1500px] mx-auto px-8 lg:px-14 xl:px-20 py-6 grid grid-cols-[minmax(320px,0.9fr)_minmax(420px,1.1fr)] gap-10 xl:gap-20 items-center">
                <section className="min-w-0 flex items-center justify-center">
                  {isVinylMode ? (
                    <div className="relative w-full max-w-[min(620px,72vh)] aspect-square flex items-center justify-center">
                      <div className="vinyl-disc" style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}>
                        <div className="w-[42%] h-[42%] rounded-full overflow-hidden border-8 border-[#080808] bg-zinc-900 relative z-10">
                          <ArtThumb
                            cover={currentPlayingSong.cover || currentCover}
                            songId={currentPlayingSong.id}
                            defaultArts={defaultArts}
                          />
                        </div>
                        <div className="absolute w-5 h-5 bg-[#050505] rounded-full border border-white/10 shadow-lg z-20" />
                      </div>

                      {/* Vinyl tonearm */}
<div
  className={`
    absolute
    top-[5%]
    right-[1%]
    w-[34%]
    h-[58%]
    pointer-events-none
    origin-[82%_12%]
    transition-transform
    duration-1000
    ease-out
    ${isPlaying ? 'rotate-[4deg]' : 'rotate-[-12deg]'}
  `}
>
  {/* Pivot housing */}
  <div
    className="
      absolute
      top-0
      right-[10%]
      w-9
      h-9
      rounded-full
      bg-zinc-700
      border-[5px]
      border-zinc-900
      shadow-[0_4px_15px_rgba(0,0,0,0.7)]
      z-30
    "
  >
    <div
      className="
        absolute
        inset-[7px]
        rounded-full
        bg-zinc-400
      "
    />
  </div>

  {/* Single continuous arm */}
  <div
    className="
      absolute
      top-[23px]
      right-[calc(10%+14px)]
      w-[7px]
      h-[76%]
      rounded-full
      bg-gradient-to-b
      from-zinc-300
      via-zinc-400
      to-zinc-600
      shadow-[2px_3px_8px_rgba(0,0,0,0.65)]
      origin-top
      rotate-[8deg]
      z-20
    "
  >
    {/* Arm joint / cartridge connector */}
    <div
      className="
        absolute
        -bottom-[5px]
        left-1/2
        -translate-x-1/2
        w-[8px]
        h-8
        rounded-full
        bg-zinc-500
      "
    />

    {/* Cartridge */}
    <div
      className="
        absolute
        -bottom-[23px]
        left-1/2
        -translate-x-[38%]
        w-12
        h-6
        rounded-[3px]
        bg-gradient-to-b
        from-zinc-300
        to-zinc-500
        border
        border-zinc-600
        shadow-[0_5px_12px_rgba(0,0,0,0.65)]
        rotate-[5deg]
        origin-left
        z-30
      "
    >
                         {/* Stylus */}
                         <div className="absolute bottom-[-9px] left-[72%] w-[2px] h-3 bg-zinc-300 rotate-[8deg] origin-top"/>
                        </div>
                      </div>
                     </div>
                    </div>
                  ) : (
                    <div key={currentPlayingSong.id} className="cover-reveal relative w-full max-w-[min(620px,72vh)] aspect-square rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10 shadow-[0_40px_120px_rgba(0,0,0,0.65)] group">
                      <ArtThumb
                        cover={currentPlayingSong.cover || currentCover}
                        songId={currentPlayingSong.id}
                        defaultArts={defaultArts}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/[0.025] pointer-events-none" />
                    </div>
                  )}
                </section>

                <section className="min-w-0 w-full max-w-[720px] justify-self-center lg:justify-self-start">
                  <div className="mb-6">
                    <p className={`text-xs uppercase tracking-[0.24em] font-black ${brandText} mb-3`}>
                      {currentPlayingSong.isRemote ? 'Cloud stream' : 'Local playback'} &middot; {currentPlayingSong.format || 'Audio'}
                    </p>
                    <h1 className="line-clamp-2 text-4xl xl:text-5xl font-black tracking-[-0.035em] leading-[1.02] text-white break-words">
                      {currentPlayingSong.title}
                    </h1>
                    <p className="text-lg xl:text-xl font-bold text-zinc-400 mt-4 truncate">
                      {currentPlayingSong.artist || 'Unknown Artist'}
                    </p>
                    {currentPlayingSong.album && (
                      <p className="text-sm text-zinc-400 font-semibold mt-2 truncate">
                        {currentPlayingSong.album}
                      </p>
                    )}
                  </div>

                  <div className="mb-8">
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      value={Math.min(progress, duration || 100)}
                      onChange={onSeek}
                      onClick={(e) => e.stopPropagation()}
                      className="block w-full h-1.5 rounded-full appearance-none cursor-pointer accent-cyan-300"
                      style={{background: `linear-gradient(to right,#22d3ee, #a5f3fc ${percent}%, #293139 ${percent}%)`}}
                      aria-label="Seek through song"
                    />
                    <div className="flex justify-between mt-3 text-xs tabular-nums text-zinc-300 font-black tracking-[0.12em]">
                      <span>{formatTime(progress)}</span>
                      <span>-{formatTime(Math.max(0, duration - progress))}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-5 xl:gap-7 mb-8">
                    <button
                      onClick={onToggleShuffle}
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${shuffleMode ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
                      aria-pressed={shuffleMode} title="Shuffle"
                    >
                      <Shuffle size={21} />
                    </button>

                    <button
                      onClick={onPrevious}
                      className="w-14 h-14 rounded-full text-white hover:bg-white/5 flex items-center justify-center transition-all active:scale-95"
                      title="Previous"
                    >
                      <SkipBack size={30} fill="currentColor" />
                    </button>

                    <button
                      onClick={onTogglePlay}
                      className={`w-20 h-20 ${brandBg} rounded-full flex items-center justify-center shadow-[0_15px_50px_rgba(34,211,238,0.18)] hover:scale-105 active:scale-95 transition-transform`}
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying
                        ? <Pause size={34} className="text-black" fill="currentColor" />
                        : <Play size={34} className="text-black ml-1.5" fill="currentColor" />}
                    </button>

                    <button
                      onClick={onNext}
                      className="w-14 h-14 rounded-full text-white hover:bg-white/5 flex items-center justify-center transition-all active:scale-95"
                      title="Next"
                    >
                      <SkipForward size={30} fill="currentColor" />
                    </button>

                    <button
                      onClick={onToggleRepeat}
                      className={`w-11 h-11 rounded-full flex items-center justify-center transition-all relative ${repeatMode > 0 ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
                      title={repeatMode === 1 ? 'Repeat one' : repeatMode === 2 ? 'Repeat all' : 'Repeat off'}
                    >
                      <Repeat size={21} />
                      {repeatMode === 1 && (
                        <span className="absolute -top-0.5 -right-0.5 bg-cyan-400 text-black text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center border-2 border-[#050505]">
                          1
                        </span>
                      )}
                    </button>
                  </div>

                  <button onClick={onOpenQueue} title="Open queue" className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-3 text-left hover:bg-white/[0.07]">
                    {nextSong && <ArtThumb cover={nextSong.cover} songId={nextSong.id} defaultArts={defaultArts} className="h-12 w-12 rounded-lg" />}
                    <span className="min-w-0 flex-1">
                      <span className="section-label text-cyan-300">{repeatMode === 1 ? 'On repeat' : nextSong ? 'Up next' : 'End of queue'}</span>
                      <span className="block truncate text-sm font-semibold">{nextSong ? [nextSong.title, nextSong.artist].filter(Boolean).join(' \u00b7 ') : 'View queue'}</span>
                    </span>
                    <ListMusic size={20} className="mr-2 text-zinc-300" />
                  </button>
                </section>
              </div>
            </main>
          </div>
        )}
      </div>
  );
}
