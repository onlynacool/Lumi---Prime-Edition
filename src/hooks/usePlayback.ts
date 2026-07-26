import { useCallback, useEffect, useState } from "react";
import { LumiAudio } from "../types";
import type { LumiSong } from "../types";

export interface PlaybackState {
  isPlaying: boolean;
  position: number;
  duration: number;
  currentIndex: number;
  shuffle: boolean;
  repeatMode: number;
}

const INITIAL_STATE: PlaybackState = {
  isPlaying: false,
  position: 0,
  duration: 0,
  currentIndex: -1,
  shuffle: false,
  repeatMode: 2,
};

export function usePlayback() {
  const [state, setState] = useState<PlaybackState>(INITIAL_STATE);
  const [volume, setVolumeState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [volumeBeforeMute, setVolumeBeforeMute] = useState(1);

  useEffect(() => {
    let active = true;
    const removers: Array<{ remove: () => void }> = [];

    void LumiAudio.getStatus().then((status) => {
      if (!active) return;
      setState({
        isPlaying: status.isPlaying,
        position: status.positionMs,
        duration: status.durationMs,
        currentIndex: status.currentIndex,
        shuffle: status.shuffleMode,
        repeatMode: status.repeatMode,
      });
    });

    const subscribe = async () => {
      const status = await LumiAudio.addListener("playbackStatus", (s) => {
        if (!active) return;
        setState({
          isPlaying: s.isPlaying,
          position: s.positionMs,
          duration: s.durationMs,
          currentIndex: s.currentIndex,
          shuffle: s.shuffleMode,
          repeatMode: s.repeatMode,
        });
      });
      if (active) removers.push(status); else status.remove();

      const ended = await LumiAudio.addListener("trackEnded", () => { void LumiAudio.next(); });
      if (active) removers.push(ended); else ended.remove();

      const next = await LumiAudio.addListener("remoteNext", () => { void LumiAudio.next(); });
      if (active) removers.push(next); else next.remove();

      const prev = await LumiAudio.addListener("remotePrev", () => { void LumiAudio.previous(); });
      if (active) removers.push(prev); else prev.remove();
    };

    void subscribe();

    return () => {
      active = false;
      removers.forEach((listener) => listener.remove());
    };
  }, []);

  const setPlaylist = useCallback(async (songs: LumiSong[], index: number, autoPlay = true) => {
    if (!songs.length || index < 0 || index >= songs.length) return;
    await LumiAudio.setPlaylist({ songs, index, autoPlay });
  }, []);

  const playSong = useCallback(async (songs: LumiSong[], index: number) => {
    await setPlaylist(songs, index, true);
  }, [setPlaylist]);

  const play = useCallback(async () => {
    if (state.currentIndex < 0) return;
    await LumiAudio.resume();
  }, [state.currentIndex]);

  const pause = useCallback(async () => { await LumiAudio.pause(); }, []);

  const togglePlay = useCallback(async () => {
    if (state.currentIndex < 0) return;
    if (state.isPlaying) await LumiAudio.pause();
    else await LumiAudio.resume();
  }, [state.currentIndex, state.isPlaying]);

  const next = useCallback(async () => { await LumiAudio.next(); }, []);
  const previous = useCallback(async () => { await LumiAudio.previous(); }, []);

  const seek = useCallback(async (positionMs: number) => {
    const safe = Math.max(0, Math.min(positionMs, state.duration > 0 ? state.duration : positionMs));
    setState((old) => ({ ...old, position: safe }));
    await LumiAudio.seekTo({ positionMs: safe });
  }, [state.duration]);

  const setShuffle = useCallback(async (enabled: boolean) => {
    await LumiAudio.setShuffle({ enabled });
  }, []);

  const toggleShuffle = useCallback(async () => {
    await LumiAudio.setShuffle({ enabled: !state.shuffle });
  }, [state.shuffle]);

  const setRepeat = useCallback(async (mode: number) => {
    await LumiAudio.setRepeat({ mode: mode === 1 || mode === 2 ? mode : 0 });
  }, []);

  const toggleRepeat = useCallback(async () => {
    const mode = state.repeatMode === 0 ? 2 : state.repeatMode === 2 ? 1 : 0;
    await LumiAudio.setRepeat({ mode });
  }, [state.repeatMode]);

  const setVolume = useCallback((value: number) => {
    const nextVolume = Math.max(0, Math.min(1, value));
    setVolumeState(nextVolume);
    if (nextVolume > 0) {
      setVolumeBeforeMute(nextVolume);
      setMuted(false);
    } else {
      setMuted(true);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((wasMuted) => {
      if (wasMuted) {
        setVolumeState(volumeBeforeMute > 0 ? volumeBeforeMute : 1);
        return false;
      }
      if (volume > 0) setVolumeBeforeMute(volume);
      setVolumeState(0);
      return true;
    });
  }, [volume, volumeBeforeMute]);

  return {
    ...state,
    volume,
    muted,
    setPlaylist,
    playSong,
    play,
    pause,
    togglePlay,
    next,
    previous,
    seek,
    setShuffle,
    toggleShuffle,
    setRepeat,
    toggleRepeat,
    setVolume,
    toggleMute,
  };
}

export type UsePlaybackReturn = ReturnType<typeof usePlayback>;
export default usePlayback;
