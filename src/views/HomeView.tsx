import { memo, useLayoutEffect, useRef } from 'react';
import { usePreference } from '../hooks/usePreference';
import { Cloud, Grid2X2, Grid3X3, ListMusic, Monitor, Trash2 } from 'lucide-react';
import type { Playlist } from '../types';
import PetToggle from '../components/PetToggle';
import ArtThumb from '../components/artwork/ArtThumb';

type Props = {
  scrollPosition: React.MutableRefObject<number>;
  petEnabled: boolean | null;
  playing: boolean;
  onTogglePet: () => void;
  folderMenu: React.ReactNode;
  playlists: Playlist[];
  defaultArts: string[];
  onOpenPlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (playlist: Playlist, event: React.MouseEvent) => void;
};

export default function HomeView({
  scrollPosition, petEnabled, playing, onTogglePet, folderMenu, playlists, defaultArts, onOpenPlaylist, onDeletePlaylist,
}: Props) {
  const [density, setDensity] = usePreference('lumi.grid', ['large', 'compact']);
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = main.current!;
    node.scrollTop = scrollPosition.current;
    return () => { scrollPosition.current = node.scrollTop; };
  }, [scrollPosition]);

  return (
    <main ref={main} aria-label="Playlists" className="library-page absolute inset-0 overflow-y-auto p-6 pt-12 xl:px-10">
      <header className="mb-8 flex items-center gap-3">
        <img src="./logo.png" alt="Lumi" className="w-20 h-20 rounded-2xl object-cover shadow-lg" />
        <div>
          <h1 className="text-4xl font-black leading-tight">Lumi</h1>
          <p className="text-zinc-400 text-sm font-medium">Your Music Companion.</p>
          <p className="text-zinc-500 text-sm font-medium">Prime Edition || by Lukan D'nivara ||</p>
        </div>
        <PetToggle enabled={petEnabled} playing={playing} onToggle={onTogglePet} />
        <div className="ml-auto">{folderMenu}</div>
      </header>
      {playlists.length === 0 && (
        <div className="flex py-16 flex-col items-center justify-center gap-2">
          <ListMusic size={32} className="mb-2 text-zinc-500" />
          <h2 className="text-lg font-bold">No playlists yet</h2>
          <p className="text-sm text-zinc-400">Use Add Folder above to create your first playlist.</p>
        </div>
      )}
      {playlists.length > 0 && (
        <div className="mb-5 flex items-center gap-3">
          <h2 className="text-xl font-bold tracking-tight">Playlists</h2>
          <span className="text-sm tabular-nums text-cyan-300">{playlists.length}</span>
          <div className="h-px flex-1 bg-white/10" />
          <div className="flex rounded-xl border border-white/10 bg-black/30 p-1">
            {(['large', 'compact'] as const).map(size => (
              <button key={size} title={size === 'large' ? 'Large covers' : 'Compact covers'}
                aria-pressed={density === size} onClick={() => setDensity(size)}
                className="rounded-lg px-3 py-1.5 text-zinc-400 hover:text-white aria-pressed:bg-cyan-400/10 aria-pressed:text-cyan-300">
                {size === 'large' ? <Grid2X2 size={16} /> : <Grid3X3 size={16} />}
              </button>
            ))}
          </div>
        </div>
      )}
      <PlaylistGrid {...{ playlists, defaultArts, onOpenPlaylist, onDeletePlaylist, density }} />
    </main>
  );
}

const PlaylistGrid = memo(function PlaylistGrid({
  playlists, defaultArts, onOpenPlaylist, onDeletePlaylist, density,
}: Pick<Props, 'playlists' | 'defaultArts' | 'onOpenPlaylist' | 'onDeletePlaylist'> & { density: string }) {
  return (
      <div className="library-grid" data-size={density}>
        {playlists.map(playlist => (
          <div key={playlist.id} className="group relative min-w-0">
            <button
              onClick={() => onOpenPlaylist(playlist)}
              className="library-card block w-full text-left active:scale-[0.98]"
            >
              <span className="mb-3 block aspect-square overflow-hidden rounded-2xl bg-zinc-900">
                <ArtThumb inList cover={playlist.cover} songId={playlist.id} defaultArts={defaultArts} />
              </span>
              <span className="flex items-center gap-2 px-1">
                {playlist.type === 'drive' ? <Cloud aria-label="Google Drive" size={15} className="shrink-0 text-cyan-300" /> : <Monitor aria-label="Local" size={15} className="shrink-0 text-zinc-400" />}
                <span className="truncate text-sm font-bold">{playlist.name}</span>
              </span>
            </button>
            <button
              aria-label={`Remove ${playlist.name}`}
              onClick={event => onDeletePlaylist(playlist, event)}
              className="absolute right-3 top-3 rounded-full bg-black/80 p-2 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
  );
});
