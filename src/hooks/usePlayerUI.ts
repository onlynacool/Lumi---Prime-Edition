import { useCallback, useState } from 'react';

export function usePlayerUI() {
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isVinylMode, setIsVinylMode] = useState(false);

  const closeQueue = useCallback(() => setIsQueueOpen(false), []);
  const openQueue = useCallback(() => setIsQueueOpen(true), []);
  const toggleQueue = useCallback(() => setIsQueueOpen(open => !open), []);

  const closeFullScreen = useCallback(() => setIsFullScreen(false), []);
  const openFullScreen = useCallback(() => setIsFullScreen(true), []);
  const toggleFullScreen = useCallback(
    () => setIsFullScreen(open => !open),
    []
  );

  const toggleVinylMode = useCallback(
    () => setIsVinylMode(enabled => !enabled),
    []
  );

  return {
    isQueueOpen,
    isFullScreen,
    isVinylMode,
    closeQueue,
    openQueue,
    toggleQueue,
    closeFullScreen,
    openFullScreen,
    toggleFullScreen,
    toggleVinylMode,
  };
}
