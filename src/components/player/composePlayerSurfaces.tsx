import type React from 'react';
import { LumiAudio, type LumiSong } from '../../types';
import QueueSidebar from '../queue/QueueSidebar';
import MiniPlayer from './MiniPlayer';
import NowPlayingView from './NowPlayingView';

type Props = {
  queue: LumiSong[];
  currentIndex: number;
  currentPlayingSong: LumiSong | null;
  currentCover: string | null;
  defaultArts: string[];
  isQueueOpen: boolean;
  isFullScreen: boolean;
  isVinylMode: boolean;
  isPlaying: boolean;
  progress: number;
  duration: number;
  shuffleMode: boolean;
  repeatMode: number;
  brandBg: string;
  brandText: string;
  onCloseQueue: () => void;
  onOpenQueue: () => void;
  onCloseFullScreen: () => void;
  onOpenFullScreen: () => void;
  onToggleVinyl: () => void;
  onTogglePlay: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onPlaySong: (songs: LumiSong[], index: number) => void;
  onSeek: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function composePlayerSurfaces({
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
  brandBg,
  brandText,
  onCloseQueue,
  onOpenQueue,
  onCloseFullScreen,
  onOpenFullScreen,
  onToggleVinyl,
  onTogglePlay,
  onToggleShuffle,
  onToggleRepeat,
  onPlaySong,
  onSeek,
}: Props) {
  const nextSong = repeatMode === 1 ? currentPlayingSong
    : queue[currentIndex + 1] ?? (repeatMode === 2 ? queue[0] : null);
  const previous = () => void LumiAudio.previous();
  const next = () => void LumiAudio.next();

  return {
    overlays: (
      <>
        {isQueueOpen && <QueueSidebar
          isPlaying={isPlaying}
          onTogglePlay={onTogglePlay}
          queue={queue}
          currentIndex={currentIndex}
          repeatMode={repeatMode}
          onClose={onCloseQueue}
          onPlaySong={onPlaySong}
          defaultArts={defaultArts}
        />}

        {isFullScreen && <NowPlayingView
          nextSong={nextSong}
          song={currentPlayingSong}
          position={currentIndex + 1}
          total={queue.length}
          currentCover={currentCover}
          defaultArts={defaultArts}
          isVinylMode={isVinylMode}
          isPlaying={isPlaying}
          progress={progress}
          duration={duration}
          shuffleMode={shuffleMode}
          repeatMode={repeatMode}
          brandBg={brandBg}
          brandText={brandText}
          onClose={onCloseFullScreen}
          onOpenQueue={onOpenQueue}
          onToggleVinyl={onToggleVinyl}
          onPrevious={previous}
          onTogglePlay={onTogglePlay}
          onNext={next}
          onToggleShuffle={onToggleShuffle}
          onToggleRepeat={onToggleRepeat}
          onSeek={onSeek}
        />}
      </>
    ),
    player: currentPlayingSong && !isFullScreen ? (
      <MiniPlayer
        song={currentPlayingSong}
        currentCover={currentCover}
        defaultArts={defaultArts}
        progress={progress}
        duration={duration}
        isPlaying={isPlaying}
        brandBg={brandBg}
        onOpenNowPlaying={onOpenFullScreen}
        onOpenQueue={onOpenQueue}
        onPrevious={previous}
        onTogglePlay={onTogglePlay}
        onNext={next}
        onSeek={onSeek}
      />
    ) : null,
  };
}
