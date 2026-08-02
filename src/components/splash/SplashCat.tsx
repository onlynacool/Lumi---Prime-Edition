import PixelAnimation from "../animation/PixelAnimation";

const frames = Array.from(
  { length: 8 },
  (_, index) =>
    `cat/splashing/splash_${String(index + 1).padStart(2, "0")}.png`
);

export default function SplashCat() {
  return (
    <div className="lumi-splash-cat">
      <PixelAnimation

frames={frames}

fps={11}

startDelay={1850}

className="pixelated"

alt="Lumi Splash Cat"

/>
    </div>
  );
}