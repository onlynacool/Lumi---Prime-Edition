import React, { memo, type ReactNode } from "react";

export interface DesktopLayoutProps {
  children: ReactNode;

  /**
   * Persistent player rendered at the bottom of the desktop window.
   * Normally this will be <MiniPlayer />.
   */
  player?: ReactNode;

  /**
   * Overlay content such as QueueSidebar.
   */
  overlay?: ReactNode;

  /**
   * Optional floating/global UI such as CatPet.
   */
  floating?: ReactNode;

  className?: string;
  contentClassName?: string;
}

function DesktopLayout({
  children,
  player,
  overlay,
  floating,
  className = "",
  contentClassName = "",
}: DesktopLayoutProps) {
  return (
    <div className={`lumi-desktop-shell ${className}`}>
      <main
        className={`lumi-desktop-main ${contentClassName}`}
      >
        {children}
      </main>

      {player && (
        <div className="lumi-desktop-player-slot">
          {player}
        </div>
      )}

      {overlay}

      {floating}
    </div>
  );
}

export default memo(DesktopLayout);
