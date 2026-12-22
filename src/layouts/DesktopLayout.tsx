import type { ReactNode } from "react";
import TitleBar from "../components/window/TitleBar";

type Props = {
  children: ReactNode;
  overlays?: ReactNode;
  player?: ReactNode;
  floating?: ReactNode;
  showTitleBar?: boolean;
};

export default function DesktopLayout({
  children,
  overlays,
  player,
  floating,
  showTitleBar = true,
}: Props) {
  return (
    <div className="lumi-desktop-shell">

      {showTitleBar && <TitleBar />}

      <div className="lumi-desktop-main" hidden={!showTitleBar}>
        {children}
      </div>

      {player && (
        <div className="lumi-desktop-player-slot">
          {player}
        </div>
      )}

      {overlays}

      {floating}

    </div>
  );
}