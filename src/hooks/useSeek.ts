import { useCallback, useEffect, useMemo, useState } from "react";

export interface UseSeekOptions {
  position: number;
  duration: number;
  onCommit: (position: number) => void | Promise<void>;
}

export interface UseSeekReturn {
  isSeeking: boolean;
  displayPosition: number;
  seekPosition: number;

  beginSeek: () => void;
  previewSeek: (position: number) => void;
  commitSeek: (position?: number) => Promise<void>;
  cancelSeek: () => void;
}

function clampPosition(position: number, duration: number): number {
  if (!Number.isFinite(position)) return 0;

  const maximum =
    Number.isFinite(duration) && duration > 0
      ? duration
      : Math.max(0, position);

  return Math.max(0, Math.min(position, maximum));
}

/**
 * Coordinates seek-bar interaction with continuously updating playback state.
 *
 * While the user is dragging, displayPosition is driven by seekPosition rather
 * than the incoming playback position. This prevents playbackStatus updates
 * from visually pulling the seek thumb backwards during a drag.
 *
 * Times are expressed in milliseconds to match LumiAudio.
 */
export function useSeek({
  position,
  duration,
  onCommit,
}: UseSeekOptions): UseSeekReturn {
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPosition, setSeekPosition] = useState(() =>
    clampPosition(position, duration)
  );

  // Keep the preview synchronized with real playback only while the user is
  // not actively seeking.
  useEffect(() => {
    if (!isSeeking) {
      setSeekPosition(clampPosition(position, duration));
    }
  }, [position, duration, isSeeking]);

  const beginSeek = useCallback(() => {
    setSeekPosition(clampPosition(position, duration));
    setIsSeeking(true);
  }, [position, duration]);

  const previewSeek = useCallback(
    (nextPosition: number) => {
      const safePosition = clampPosition(nextPosition, duration);

      // SeekBar calls onSeek immediately on mouse-down, so treating preview as
      // the beginning of a seek also makes click-to-seek work correctly.
      setIsSeeking(true);
      setSeekPosition(safePosition);
    },
    [duration]
  );

  const commitSeek = useCallback(
    async (positionOverride?: number) => {
      const target = clampPosition(
        positionOverride ?? seekPosition,
        duration
      );

      // Keep the thumb at the committed destination until playback catches up.
      setSeekPosition(target);

      try {
        await onCommit(target);
      } finally {
        setIsSeeking(false);
      }
    },
    [duration, onCommit, seekPosition]
  );

  const cancelSeek = useCallback(() => {
    setSeekPosition(clampPosition(position, duration));
    setIsSeeking(false);
  }, [position, duration]);

  const displayPosition = useMemo(
    () =>
      isSeeking
        ? seekPosition
        : clampPosition(position, duration),
    [isSeeking, seekPosition, position, duration]
  );

  return {
    isSeeking,
    displayPosition,
    seekPosition,
    beginSeek,
    previewSeek,
    commitSeek,
    cancelSeek,
  };
}

export default useSeek;
