import { useCallback, useMemo, useState } from "react";
import type { LumiSong } from "../types";

export interface QueueSnapshot {
  songs: LumiSong[];
  currentIndex: number;
}

export interface UseQueueOptions {
  initialSongs?: LumiSong[];
  initialIndex?: number;
}

function clampIndex(index: number, length: number): number {
  if (length <= 0) return -1;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(Math.trunc(index), length - 1));
}

export function useQueue({
  initialSongs = [],
  initialIndex = initialSongs.length ? 0 : -1,
}: UseQueueOptions = {}) {
  const [songs, setSongs] = useState<LumiSong[]>(initialSongs);
  const [currentIndex, setCurrentIndex] = useState(
    clampIndex(initialIndex, initialSongs.length)
  );

  const currentSong = useMemo(
    () =>
      currentIndex >= 0 && currentIndex < songs.length
        ? songs[currentIndex]
        : null,
    [songs, currentIndex]
  );

  const replaceQueue = useCallback(
    (nextSongs: LumiSong[], index = 0): QueueSnapshot => {
      const safeIndex = clampIndex(index, nextSongs.length);
      setSongs(nextSongs);
      setCurrentIndex(safeIndex);

      return {
        songs: nextSongs,
        currentIndex: safeIndex,
      };
    },
    []
  );

  const clearQueue = useCallback(() => {
    setSongs([]);
    setCurrentIndex(-1);
  }, []);

  const selectIndex = useCallback(
    (index: number) => {
      setCurrentIndex(clampIndex(index, songs.length));
    },
    [songs.length]
  );

  const append = useCallback((song: LumiSong) => {
    setSongs((previous) => {
      const next = [...previous, song];

      setCurrentIndex((index) =>
        index < 0 ? 0 : clampIndex(index, next.length)
      );

      return next;
    });
  }, []);

  const appendMany = useCallback((newSongs: LumiSong[]) => {
    if (!newSongs.length) return;

    setSongs((previous) => {
      const next = [...previous, ...newSongs];

      setCurrentIndex((index) =>
        index < 0 ? 0 : clampIndex(index, next.length)
      );

      return next;
    });
  }, []);

  const removeAt = useCallback((index: number) => {
    setSongs((previous) => {
      if (index < 0 || index >= previous.length) return previous;

      const next = previous.filter((_, songIndex) => songIndex !== index);

      setCurrentIndex((current) => {
        if (!next.length) return -1;

        if (index < current) return current - 1;

        if (index === current) {
          return Math.min(current, next.length - 1);
        }

        return clampIndex(current, next.length);
      });

      return next;
    });
  }, []);

  const move = useCallback((fromIndex: number, toIndex: number) => {
    setSongs((previous) => {
      if (
        fromIndex < 0 ||
        fromIndex >= previous.length ||
        toIndex < 0 ||
        toIndex >= previous.length ||
        fromIndex === toIndex
      ) {
        return previous;
      }

      const next = [...previous];
      const [movedSong] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, movedSong);

      setCurrentIndex((current) => {
        if (current === fromIndex) return toIndex;

        if (fromIndex < current && toIndex >= current) {
          return current - 1;
        }

        if (fromIndex > current && toIndex <= current) {
          return current + 1;
        }

        return current;
      });

      return next;
    });
  }, []);

  const syncCurrentIndex = useCallback(
    (index: number) => {
      setCurrentIndex(clampIndex(index, songs.length));
    },
    [songs.length]
  );

  const snapshot = useCallback(
    (): QueueSnapshot => ({
      songs,
      currentIndex,
    }),
    [songs, currentIndex]
  );

  return {
    songs,
    currentIndex,
    currentSong,
    hasSongs: songs.length > 0,
    length: songs.length,

    replaceQueue,
    clearQueue,
    selectIndex,

    append,
    appendMany,
    removeAt,
    move,

    syncCurrentIndex,
    snapshot,
  };
}

export type UseQueueReturn = ReturnType<typeof useQueue>;
export default useQueue;
