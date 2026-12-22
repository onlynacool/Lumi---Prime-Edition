import { usePreference } from './usePreference';
import { useCallback, useState } from 'react';

export function usePlayerUI() {
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [artMode, setArtMode] = usePreference('lumi.art', ['cover', 'vinyl']);
  const isVinylMode = artMode === 'vinyl';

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
    () => setArtMode(isVinylMode ? 'cover' : 'vinyl'),
    [isVinylMode, setArtMode]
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
