import { memo, useMemo, useRef } from 'react';
import { formatTime } from '../utils';
import { Check, ChevronDown, ChevronLeft, Cloud, Edit2, Image as ImageIcon, Music, Play, RefreshCw, Search, Shuffle, X } from 'lucide-react';
import type { LumiSong } from '../types';
import type { Playlist } from '../types';
import ArtThumb from '../components/artwork/ArtThumb';

export type SongSortOrder = {
  field: 'name' | 'date';
  direction: 'asc' | 'desc';
};

const sortOptions = [
  { field: 'name', direction: 'asc', label: 'A-Z' },
  { field: 'name', direction: 'desc', label: 'Z-A' },
  { field: 'date', direction: 'desc', label: 'Newest' },
  { field: 'date', direction: 'asc', label: 'Oldest' },
] as const;

type Props = {
  playlist: Playlist;
  editCover: string | null;
  refreshing: boolean;
  sortedSongs: LumiSong[];
  searchedSongs: LumiSong[];
  currentPlayingSong: LumiSong | null;
  isPlaying: boolean;
  isEditing: boolean;
  editName: string;
  playlistSearch: string;
  sortOrder: SongSortOrder;
  defaultArts: string[];
  brandText: string;
  brandBg: string;
  onBack: () => void;
  onRefresh: (playlist: Playlist) => void;
  onStartEditing: () => void;
  onEditNameChange: (value: string) => void;
  onCoverUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSaveEdits: () => void;
  onCancelEdits: () => void;
  onPlaySong: (songs: LumiSong[], index: number) => void;
  onShufflePlay: () => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sortOrder: SongSortOrder) => void;
};

function PlaylistView({
  playlist,
  editCover,
  refreshing,
  sortedSongs,
  searchedSongs,
  currentPlayingSong,
  isPlaying,
  isEditing,
  editName,
  playlistSearch,
  sortOrder,
  defaultArts,
  brandText,
  brandBg,
  onBack,
  onRefresh,
  onStartEditing,
  onEditNameChange,
  onCoverUpload,
  onSaveEdits,
  onCancelEdits,
  onPlaySong,
  onShufflePlay,
  onSearchChange,
  onSortChange,
}: Props) {
  const search = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const tracks = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const selected = sortOptions.find(option =>
    option.field === sortOrder.field && option.direction === sortOrder.direction
  );

  function showFirstResult() {
    const bar = toolbar.current;
    const list = tracks.current;
    if (!bar || !list || !bar.parentElement) return;
    const overlap = bar.getBoundingClientRect().bottom - list.getBoundingClientRect().top;
    if (overlap > 0) bar.parentElement.scrollTop -= overlap;
  }

  const { positions, total } = useMemo(() => {
    const positions = new Map<string, number>();
    let total = 0;
    sortedSongs.forEach((song, index) => {
      positions.set(song.id, index);
      total += song.durationMs || 0;
    });
    return { positions, total };
  }, [sortedSongs]);

  const minutes = Math.max(1, Math.round(total / 60000));
  const lengthLabel = minutes >= 60
    ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min`
    : `${minutes} min`;

  return (
    <div className="playlist-page flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-3">
        <button onClick={onBack} className="flex items-center gap-2 py-1.5 text-sm font-semibold text-zinc-300 hover:text-cyan-300">
          <ChevronLeft size={19} /> Library
        </button>
        <button disabled={refreshing} onClick={() => onRefresh(playlist)} className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10">
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center gap-7 px-7 pt-2 pb-6">
          <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-xl xl:h-44 xl:w-44">
              <ArtThumb cover={isEditing ? editCover : playlist.cover} songId={playlist.id} defaultArts={defaultArts} />
              {isEditing && (
                <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 cursor-pointer opacity-100">
                  <ImageIcon size={28} />
                  <span className="text-xs font-semibold">Choose photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={onCoverUpload} />
                </label>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="section-label mb-2 text-cyan-300">{playlist.type === 'drive' ? 'Google Drive' : 'Local'} playlist</p>
              {isEditing ? (
                <div className="flex flex-col gap-3 max-w-md">
                  <input value={editName} onChange={e => onEditNameChange(e.target.value)} className="bg-zinc-800 text-2xl font-black rounded-md px-3 py-2 outline-none border border-zinc-700 text-center" />
                  <div className="flex gap-2">
                    <button onClick={onSaveEdits} className={`${brandBg} text-black px-5 py-2 rounded-full font-bold text-sm shadow-lg`}>Save</button>
                    <button onClick={onCancelEdits} className="bg-zinc-800 border border-zinc-700 px-5 py-2 rounded-full font-bold text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <h1>
                  <button onClick={onStartEditing} title="Edit playlist" className="flex max-w-full items-center gap-4 text-4xl xl:text-5xl font-black tracking-tight hover:text-cyan-100">
                    <span className="truncate pb-1">{playlist.name}</span>
                    <Edit2 size={17} className="shrink-0 text-zinc-400" />
                  </button>
                </h1>
              )}
              <p className="mt-2 text-sm text-zinc-300">
                {sortedSongs.length} {sortedSongs.length === 1 ? 'song' : 'songs'}
                {total > 0 && <> &middot; {lengthLabel}</>}
              </p>
          </div>
        </div>
        <div ref={toolbar} className="playlist-toolbar sticky top-0 z-20 flex items-center gap-3 border-y border-white/5 bg-[#0b1014] px-6 py-3">
          <button title="Play playlist" disabled={!sortedSongs.length} onClick={() => onPlaySong(sortedSongs, 0)} className={`w-11 h-11 ${brandBg} rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-xl active:scale-95`}>
            <Play size={21} className="text-black ml-1" fill="currentColor" />
          </button>
          <button title="Shuffle playlist" disabled={!sortedSongs.length} onClick={onShufflePlay} className="w-11 h-11 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-lg active:scale-95">
            <Shuffle size={22} className={brandText} />
          </button>

          <div className="flex h-11 w-[340px] min-w-0 items-center rounded-full border border-white/10 bg-[#101419] focus-within:border-cyan-400">
            <button type="button" aria-label="Focus song search" onClick={() => search.current?.focus()}
              className="grid h-full w-11 shrink-0 place-items-center text-zinc-400 hover:text-cyan-300">
              <Search size={17} />
            </button>
            <input ref={search} value={playlistSearch} aria-label="Search songs"
              onChange={event => { showFirstResult(); onSearchChange(event.target.value); }}
              placeholder="Search songs, artists or albums" spellCheck={false}
              className="h-full min-w-0 flex-1 rounded-r-full bg-transparent pr-2 text-sm text-white outline-none placeholder:text-zinc-400" />
            {playlistSearch && (
              <button type="button" title="Clear search"
                onClick={() => { showFirstResult(); onSearchChange(''); search.current?.focus(); }}
                className="grid h-full w-10 place-items-center text-zinc-400 hover:text-white">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-4"
            onKeyDown={event => {
              if (event.code === 'Space' || (event.key === 'Escape' && menu.current?.matches(':popover-open'))) {
                event.stopPropagation();
              }
            }}>
            <span className="max-w-[18vw] truncate text-xs text-zinc-400">
              {playlistSearch ? searchedSongs.length + ' results' : playlist.name}
            </span>
            <button {...{ popovertarget: 'song-sort' }} aria-label="Sort songs"
              className="flex h-11 w-28 items-center justify-between rounded-full border border-white/10 bg-zinc-900 px-4 text-sm hover:border-cyan-400">
              {selected?.label} <ChevronDown size={16} />
            </button>
            <div ref={menu} id="song-sort" {...{ popover: 'auto' }} role="group" aria-label="Song order"
              className="fixed inset-auto m-0 w-40 rounded-xl border border-white/10 bg-[#111820] p-1.5 text-white shadow-xl">
              {sortOptions.map(option => (
                <button key={option.label} aria-pressed={selected === option}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-white/10 aria-pressed:text-cyan-300"
                  onClick={() => {
                    menu.current?.hidePopover();
                    showFirstResult();
                    onSortChange(option);
                  }}>
                  {option.label}
                  {selected === option && <Check size={15} />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={tracks} className="px-4 pt-2 pb-6 relative z-10">
          {searchedSongs.map((song) => {
            const isCurrent = currentPlayingSong?.id === song.id;
            const songIndex = positions.get(song.id)!;

            return (
              <button key={song.id} onClick={() => onPlaySong(sortedSongs, songIndex)} className={`track-row flex w-full items-center gap-4 p-2.5 text-left rounded-xl hover:bg-white/5 transition-colors group ${isCurrent ? 'bg-cyan-500/10' : ''}`}>
                <span className="w-8 text-center text-xs tabular-nums text-zinc-400">{songIndex + 1}</span>
                <div className="w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800 border border-white/5 relative">
                  <ArtThumb inList cover={song.cover} songId={song.id} defaultArts={defaultArts} />
                  {isCurrent && isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="flex gap-0.5 items-end h-4">
                        <div className="w-0.5 bg-cyan-400 animate-music-bar-1" />
                        <div className="w-0.5 bg-cyan-400 animate-music-bar-2" />
                        <div className="w-0.5 bg-cyan-400 animate-music-bar-3" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="truncate flex-1">
                  <p className={`font-bold truncate text-sm ${isCurrent ? brandText : 'text-zinc-100'}`}>{song.title}</p>
                  <p className="text-xs text-zinc-400 font-medium truncate">{song.artist || 'Unknown Artist'}</p>
                </div>

                {song.isRemote && <Cloud size={14} className="text-zinc-700 flex-shrink-0" />}
                <span className="text-[10px] tracking-wider uppercase text-zinc-400 font-bold">{song.format}</span>
                <span className="w-14 text-right text-xs tabular-nums text-zinc-300">{song.durationMs ? formatTime(song.durationMs) : '\u2014'}</span>
              </button>
            );
          })}

          {playlistSearch.trim() && searchedSongs.length === 0 && (
            <div className="py-20 text-center">
              <Search size={30} className="mx-auto mb-4 text-zinc-700" />
              <p className="text-zinc-400 font-bold">No songs found</p>
              <p className="text-zinc-600 text-sm mt-1">No matches for "{playlistSearch}"</p>
              <button type="button" onClick={() => onSearchChange('')} className="mt-5 px-5 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white hover:border-zinc-700 transition-all">
                Clear search
              </button>
            </div>
          )}

          {!playlistSearch.trim() && sortedSongs.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 opacity-20">
              <Music size={64} />
              <p className="mt-4 font-bold">No songs found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default memo(PlaylistView);
