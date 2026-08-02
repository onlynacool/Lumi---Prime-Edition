import { Minus, Square, X } from "lucide-react";

declare global {
  interface Window {
    electronWindow: {
      minimize: () => void;
      maximize: () => void;
      close: () => void;
    };
  }
}

export default function TitleBar() {
  return (
    <header className="lumi-titlebar">
      <div className="lumi-titlebar-left">
        <img src="logo.png" alt="Lumi" className="lumi-titlebar-logo lumi-window-icon" />

        <span className="lumi-titlebar-title">
          Lumi ~ Prime Edition
        </span>
      </div>

      <div
        className="lumi-titlebar-drag"
        style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
      />

      <div
        className="lumi-titlebar-buttons"
        style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
      >
        <button className="lumi-window-icon" onClick={() => window.electronWindow.minimize()}>
          <Minus size={15} />
        </button>

        <button className="lumi-window-icon" onClick={() => window.electronWindow.maximize()}>
          <Square size={13} />
        </button>

        <button className="lumi-window-icon close" onClick={() => window.electronWindow.close()}>
          <X size={15} />
        </button>
      </div>
    </header>
  );
}