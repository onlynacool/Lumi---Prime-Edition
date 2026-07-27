import { useEffect, useRef } from 'react';
import { LumiAudio } from '../types';

type Options = {
  currentIndex: number;
  isPlaying: boolean;
};

export function useTaskbarControls({ currentIndex, isPlaying }: Options) {
  const currentIndexRef = useRef(currentIndex);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  useEffect(() => {
    const unsubscribe = window.lumiAPI.onTaskbarControl?.((action) => {
      if (action === 'previous') {
        void LumiAudio.previous();
        return;
      }

      if (action === 'next') {
        void LumiAudio.next();
        return;
      }

      if (action === 'playPause' && currentIndexRef.current >= 0) {
        if (isPlayingRef.current) void LumiAudio.pause();
        else void LumiAudio.resume();
      }
    });

    return () => unsubscribe?.();
  }, []);
}
