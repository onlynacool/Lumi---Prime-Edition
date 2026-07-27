import { useEffect } from 'react';
import { LumiAudio, type LumiSong } from '../types';

type Options = {
  song: LumiSong | null;
  currentCover: string | null;
  playlistName?: string;
  isPlaying: boolean;
};

export function useMediaSession({
  song,
  currentCover,
  playlistName,
  isPlaying,
}: Options) {
  useEffect(() => {
    if (!('mediaSession' in navigator) || !song) return;

    const artwork = currentCover
      ? [
          { src: currentCover, sizes: '512x512' },
          { src: currentCover, sizes: '256x256' },
          { src: currentCover, sizes: '128x128' },
        ]
      : [];

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title || 'Unknown Title',
        artist: song.artist || 'Unknown Artist',
        album: song.album || playlistName || 'Lumi',
        artwork,
      });
    } catch (error) {
      console.warn('Could not publish Lumi media metadata:', error);
    }

    const setAction = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler
    ) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {}
    };

    setAction('play', () => { void LumiAudio.resume(); });
    setAction('pause', () => { void LumiAudio.pause(); });
    setAction('previoustrack', () => { void LumiAudio.previous(); });
    setAction('nexttrack', () => { void LumiAudio.next(); });
    setAction('seekto', details => {
      if (typeof details.seekTime === 'number') {
        void LumiAudio.seekTo({ positionMs: details.seekTime * 1000 });
      }
    });

    return () => {
      try { navigator.mediaSession.setActionHandler('play', null); } catch {}
      try { navigator.mediaSession.setActionHandler('pause', null); } catch {}
      try { navigator.mediaSession.setActionHandler('previoustrack', null); } catch {}
      try { navigator.mediaSession.setActionHandler('nexttrack', null); } catch {}
      try { navigator.mediaSession.setActionHandler('seekto', null); } catch {}
    };
  }, [song?.id, song?.title, song?.artist, song?.album, currentCover, playlistName]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {}
  }, [isPlaying]);
}
