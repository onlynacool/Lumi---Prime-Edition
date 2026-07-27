import { useEffect, useRef } from 'react';
import { LumiAudio, type LumiSong } from '../types';

type ActiveView = 'home' | 'playlist';

type Options = {
  isPlaying: boolean;
  currentIndex: number;
  queue: LumiSong[];
  isQueueOpen: boolean;
  isFullScreen: boolean;
  activeView: ActiveView;
  onCloseQueue: () => void;
  onCloseFullScreen: () => void;
  onReturnHome: () => void;
  onToggleQueue: () => void;
  onToggleFullScreen: () => void;
};

export function useKeyboardShortcuts({
  isPlaying,
  currentIndex,
  queue,
  isQueueOpen,
  isFullScreen,
  activeView,
  onCloseQueue,
  onCloseFullScreen,
  onReturnHome,
  onToggleQueue,
  onToggleFullScreen,
}: Options) {
  const currentIndexRef = useRef(currentIndex);
  const queueRef = useRef(queue);
  const isQueueOpenRef = useRef(isQueueOpen);
  const isFullScreenRef = useRef(isFullScreen);
  const activeViewRef = useRef(activeView);

  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { isQueueOpenRef.current = isQueueOpen; }, [isQueueOpen]);
  useEffect(() => { isFullScreenRef.current = isFullScreen; }, [isFullScreen]);
  useEffect(() => { activeViewRef.current = activeView; }, [activeView]);

  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable ||
        Boolean(target.closest(
          'input, textarea, select, [contenteditable="true"], [role="textbox"]'
        ))
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;

      if (
        event.code === 'Space' &&
        !event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey
      ) {
        event.preventDefault();
        if (currentIndexRef.current >= 0) {
          if (isPlaying) void LumiAudio.pause();
          else void LumiAudio.resume();
        }
        return;
      }

      if (
        event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey &&
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();
        void LumiAudio.next();
        return;
      }

      if (
        event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey &&
        event.key === 'ArrowLeft'
      ) {
        event.preventDefault();
        void LumiAudio.previous();
        return;
      }

      if (event.key === 'Escape') {
        if (isQueueOpenRef.current) {
          event.preventDefault();
          onCloseQueue();
          return;
        }

        if (isFullScreenRef.current) {
          event.preventDefault();
          onCloseFullScreen();
          return;
        }

        if (activeViewRef.current === 'playlist') {
          event.preventDefault();
          onReturnHome();
        }
        return;
      }

      if (
        event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey &&
        event.key.toLowerCase() === 'q'
      ) {
        event.preventDefault();
        onToggleQueue();
        return;
      }

      if (
        event.ctrlKey && !event.shiftKey && !event.altKey && !event.metaKey &&
        event.key.toLowerCase() === 'n' &&
        queueRef.current[currentIndexRef.current]
      ) {
        event.preventDefault();
        onToggleFullScreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPlaying,
    onCloseQueue,
    onCloseFullScreen,
    onReturnHome,
    onToggleQueue,
    onToggleFullScreen,
  ]);
}
