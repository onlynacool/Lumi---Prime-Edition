import { memo, useLayoutEffect, useRef } from 'react';
import { ListMusic, Pause, Play, X } from 'lucide-react';
import type { LumiSong } from '../../types';
import { formatTime } from '../../utils';
import ArtThumb from '../artwork/ArtThumb';

type Props = {
  queue: LumiSong[];
  currentIndex: number;
  repeatMode: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClose: () => void;
  onPlaySong: (songs: LumiSong[], index: number) => void;
  defaultArts: string[];
};

function QueueSidebar({
  queue, currentIndex, repeatMode, isPlaying, onTogglePlay, onClose, onPlaySong, defaultArts,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  useLayoutEffect(() => { list.current?.scrollTo(0, 0); }, [currentIndex, queue]);

  const current = queue[currentIndex];
  const count = repeatMode === 2 && current ? queue.length - 1 : queue.length - currentIndex - 1;
  return (
    <dialog ref={dialog} aria-label="Queue" className="queue-panel" onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 px-6 py-5">
          <ListMusic size={22} className="text-cyan-300" />
          <h2 className="flex-1 text-xl font-bold">Queue</h2>
          <button title="Close queue" onClick={onClose} className="rounded-full p-2 text-zinc-300 hover:bg-white/10"><X size={20} /></button>
        </header>
        {current && (
          <button onClick={onTogglePlay} title={isPlaying ? 'Pause' : 'Play'}
            className="mx-4 flex items-center gap-3 rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-3 text-left hover:bg-cyan-300/10">
            <ArtThumb cover={current.cover} songId={current.id} defaultArts={defaultArts} className="h-16 w-16 rounded-xl" />
            <span className="min-w-0 flex-1">
              <span className="section-label text-cyan-300">{isPlaying ? 'Now playing' : 'Paused'}</span>
              <span className="block truncate text-sm font-semibold">{current.title}</span>
              <span className="block truncate text-xs text-zinc-400">{current.artist || 'Unknown Artist'}</span>
            </span>
            <span className="rounded-full bg-cyan-300 p-2.5 text-black">
              {isPlaying ? <Pause fill="currentColor" size={16} /> : <Play fill="currentColor" size={16} />}
            </span>
          </button>
        )}
        <div className="flex items-center gap-2 px-6 py-5 text-xs text-zinc-400">
          <h3 className="section-label text-zinc-200">{repeatMode === 1 ? 'After repeat' : 'Up next'}</h3>
          <span>{count}</span>
          {current && repeatMode > 0 && <span className="ml-auto text-cyan-300">{repeatMode === 1 ? 'Repeating current song' : 'Repeat all'}</span>}
        </div>
        <div ref={list} className="flex-1 overflow-y-auto px-4 pb-4">
          {!count && <p className="py-8 text-center text-sm text-zinc-400">{current ? 'End of queue' : 'Queue is empty'}</p>}
          {Array.from({ length: count }, (_, offset) => {
            const index = (currentIndex + 1 + offset) % queue.length;
            const song = queue[index];
            return (
              <button key={index} onClick={() => onPlaySong(queue, index)}
                className="track-row flex w-full items-center gap-3 rounded-xl p-2.5 text-left hover:bg-white/5">
                <span className="w-5 text-center text-xs tabular-nums text-zinc-500">{offset + 1}</span>
                <ArtThumb inList cover={song.cover} songId={song.id} defaultArts={defaultArts} className="h-11 w-11 rounded-lg" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{song.title}</span>
                  <span className="block truncate text-xs text-zinc-400">{song.artist || 'Unknown Artist'}</span>
                </span>
                <span className="text-xs tabular-nums text-zinc-400">{song.durationMs ? formatTime(song.durationMs) : song.format}</span>
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}

export default memo(QueueSidebar);
