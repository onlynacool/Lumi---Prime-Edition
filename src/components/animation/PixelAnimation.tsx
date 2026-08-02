import useFrameAnimation from "../../hooks/useFrameAnimation";

type Props = {
  frames: string[];
  fps?: number;
  className?: string;
  alt?: string;
  startDelay?: number;
};

export default function PixelAnimation({
  frames,
  fps = 10,
  className = "",
  alt = "",
  startDelay= 0 ,
}: Props) {
  const frame = useFrameAnimation({
    frameCount: frames.length,
    fps,
    startDelay,
  });

  return (
    <img
      src={frames[frame]}
      alt={alt}
      draggable={false}
      className={className}
    />
  );
}