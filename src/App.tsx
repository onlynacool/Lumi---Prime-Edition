import React from 'react';

import HomeView from './views/HomeView';
import useSplash from "./hooks/useSplash";
import PlaylistView from './views/PlaylistView';
import FolderMenu from './components/window/FolderMenu';
import DesktopLayout from './layouts/DesktopLayout';
import { useDefaultArtwork } from './hooks/useDefaultArtwork';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useMediaSession } from './hooks/useMediaSession';
import { useSessionPersistence } from './hooks/useSessionPersistence';
import { useTaskbarControls } from './hooks/useTaskbarControls';
import { usePlayback } from './hooks/usePlayback';
import { usePlaylists } from './hooks/usePlaylists';
import { useQueue } from './hooks/useQueue';
import { usePlayerUI } from './hooks/usePlayerUI';
import { useCurrentArtwork } from './hooks/useCurrentArtwork';
import { BRAND_BG, BRAND_TEXT } from './config/theme';
import composePlayerSurfaces from './components/player/composePlayerSurfaces';
import SplashScreen from "./components/splash/SplashScreen";

export default function App() {
  const defaultArts = useDefaultArtwork();

  const {
    activeView,
    currentPlaylist,
    currentSongs,
    sortOrder,
    setSortOrder,
    editCover,
    playlistSearch,
    setPlaylistSearch,
    isProcessing,
    processStatus,
    driveUrl,
    setDriveUrl,
    isEditing,
    editName,
    setEditName,
    sortedSongs,
    searchedSongs,
    playlists,
    connectFolder,
    connectDrive,
    rescanPlaylist,
    openPlaylist,
    startEditing,
    saveEdits,
    cancelEdits,
    handleCoverUpload,
    deletePlaylist,
    returnToLibrary,
  } = usePlaylists();

  const {
    queue,
    setQueue,
    currentIndex,
    setCurrentIndex,
    currentPlayingSong,
    isPlaying,
    progress,
    duration,
    shuffleMode,
    setShuffleMode,
    repeatMode,
    playSong,
    togglePlay,
    toggleRepeat,
    seekTo,
  } = usePlayback();

  const {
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
  } = usePlayerUI();

  const currentCover = useCurrentArtwork(currentPlayingSong);

  const {
    toggleShuffle,
    shufflePlay,
  } = useQueue({
    queue,
    setQueue,
    currentIndex,
    setCurrentIndex,
    currentPlayingSong,
    shuffleMode,
    setShuffleMode,
    sortedSongs,
    currentSongs,
  });

  const handleSeek = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await seekTo(Number(e.target.value));
  };

  const playerSurfaces = composePlayerSurfaces({
    queue,
    currentIndex,
    currentPlayingSong,
    currentCover,
    defaultArts,
    isQueueOpen,
    isFullScreen,
    isVinylMode,
    isPlaying,
    progress,
    duration,
    shuffleMode,
    repeatMode,
    brandBg: BRAND_BG,
    brandText: BRAND_TEXT,
    onCloseQueue: closeQueue,
    onOpenQueue: openQueue,
    onCloseFullScreen: closeFullScreen,
    onOpenFullScreen: openFullScreen,
    onToggleVinyl: toggleVinylMode,
    onTogglePlay: togglePlay,
    onToggleShuffle: toggleShuffle,
    onToggleRepeat: toggleRepeat,
    onPlaySong: playSong,
    onSeek: handleSeek,
  });

  useMediaSession({
    song: currentPlayingSong,
    currentCover,
    playlistName: currentPlaylist?.name,
    isPlaying,
  });

  useSessionPersistence(queue, currentIndex);

  const [petEnabled, setPetEnabled] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    let active = true;
    window.lumiAPI.storeGet('petEnabled').then(value => {
      if (active) setPetEnabled(value !== 'off');
    }).catch(() => { if (active) setPetEnabled(true); });
    return () => { active = false; };
  }, []);

  const togglePet = () => {
    if (petEnabled === null) return;
    const enabled = !petEnabled;
    setPetEnabled(enabled);
    window.lumiAPI.storeSet('petEnabled', enabled ? 'on' : 'off').catch(() => {
      alert('Lumi could not save the pet setting for next time.');
    });
  };

  React.useEffect(() => {
    if (petEnabled === null) return;
    window.lumiAPI.petState({
      enabled: petEnabled,
      title: currentPlayingSong?.title || '',
      artist: currentPlayingSong?.artist || '',
      playing: isPlaying, shuffle: shuffleMode, repeat: repeatMode,
      loaded: !!currentPlayingSong,
    });
  }, [petEnabled, currentPlayingSong, isPlaying, shuffleMode, repeatMode]);

  useTaskbarControls({
    toggleShuffle, toggleRepeat,
    currentIndex,
    isPlaying,
  });

  useKeyboardShortcuts({
    isPlaying,
    currentIndex,
    queue,
    isQueueOpen,
    isFullScreen,
    activeView,
    onCloseQueue: closeQueue,
    onCloseFullScreen: closeFullScreen,
    onReturnHome: returnToLibrary,
    onToggleQueue: toggleQueue,
    onToggleFullScreen: toggleFullScreen,
  });

  const libraryScroll = React.useRef(0);
  const splash = useSplash();

  return (
    <DesktopLayout
      showTitleBar={!isFullScreen}
      overlays={playerSurfaces.overlays}
      player={playerSurfaces.player}

    >
   
      {splash.visible && (
            <SplashScreen
                fadeOut={splash.fadeOut}
                title="Lumi"
                subtitle="Yours,"
            />
        )}

      {activeView === 'home' && (
        <HomeView
          scrollPosition={libraryScroll}
          petEnabled={petEnabled}
          playing={isPlaying}
          onTogglePet={togglePet}
          folderMenu={
            <FolderMenu
              driveUrl={driveUrl}
              isProcessing={isProcessing}
              processStatus={processStatus}
              onDriveUrlChange={setDriveUrl}
              onConnectFolder={connectFolder}
              onConnectDrive={connectDrive}
            />
          }
          playlists={playlists}
          defaultArts={defaultArts}
          onOpenPlaylist={openPlaylist}
          onDeletePlaylist={deletePlaylist}
        />
      )}
       
      {activeView === 'playlist' && currentPlaylist && (
        <PlaylistView
          playlist={currentPlaylist}
          editCover={editCover}
          refreshing={isProcessing}
          sortedSongs={sortedSongs}
          searchedSongs={searchedSongs}
          currentPlayingSong={currentPlayingSong}
          isPlaying={isPlaying}
          isEditing={isEditing}
          editName={editName}
          playlistSearch={playlistSearch}
          sortOrder={sortOrder}
          defaultArts={defaultArts}
          brandText={BRAND_TEXT}
          brandBg={BRAND_BG}
          onBack={returnToLibrary}
          onRefresh={rescanPlaylist}
          onStartEditing={startEditing}
          onEditNameChange={setEditName}
          onCoverUpload={handleCoverUpload}
          onSaveEdits={saveEdits}
          onCancelEdits={cancelEdits}
          onPlaySong={playSong}
          onShufflePlay={shufflePlay}
          onSearchChange={setPlaylistSearch}
          onSortChange={setSortOrder}
        />
      )}
    
    </DesktopLayout>
  );
}
