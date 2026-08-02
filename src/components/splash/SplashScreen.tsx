import "./SplashScreen.css";
import SplashCat from "./SplashCat";

type Props = {
  fadeOut: boolean;
  title?: string;
 subtitle?: string;
};

export default function SplashScreen({
  fadeOut,
  title = "Lumi",
  subtitle = "Yours,",
}: Props) {
  return (
    <div className={`lumi-splash ${fadeOut ? "lumi-splash-hide" : ""}`}>
      <div className="lumi-splash-glow" />

      <div className="lumi-splash-letter">
        <div className="lumi-yours">
          {subtitle}
        </div>

        <div className="lumi-logo">
          {title}
        </div>
      </div>
      <SplashCat />
    </div>
  );
}