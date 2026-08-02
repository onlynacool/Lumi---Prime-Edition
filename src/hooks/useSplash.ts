import { useEffect, useState } from "react";

const SPLASH_DURATION = 3000;
const FADE_DURATION = 700;

export default function useSplash() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {

    const fadeTimer = window.setTimeout(() => {
      setFadeOut(true);
    }, SPLASH_DURATION - FADE_DURATION);

    const removeTimer = window.setTimeout(() => {
      setVisible(false);
      setCompleted(true);
    }, SPLASH_DURATION);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };

  }, []);

  return {
    visible,
    fadeOut,
    completed,
  };
}