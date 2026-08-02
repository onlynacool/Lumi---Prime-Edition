import { useEffect, useState } from "react";

type Options = {
  frameCount: number;
  fps?: number;
  loop?: boolean;
  startDelay?: number;
};

export default function useFrameAnimation({
  frameCount,
 fps = 10,
  loop = true,
  startDelay = 0,
}: Options) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (frameCount <= 1) return;

    let interval: number;

    const timeout = window.setTimeout(() => {

      interval = window.setInterval(() => {

        setFrame(current => {

          const next = current + 1;

          if (next >= frameCount) {
            return loop ? 0 : frameCount - 1;
          }

          return next;

        });

      }, 1000 / fps);

    }, startDelay);

    return () => {

      clearTimeout(timeout);

      clearInterval(interval);

    };

  }, [frameCount, fps, loop, startDelay]);

  return frame;
}