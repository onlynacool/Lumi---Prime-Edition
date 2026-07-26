import { useEffect } from "react";

export interface UseKeyboardOptions {
  enabled?: boolean;

  onPlayPause?: () => void | Promise<void>;
  onNext?: () => void | Promise<void>;
  onPrevious?: () => void | Promise<void>;

  onEscape?: () => void;
  onQueueToggle?: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  if (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  ) {
    return true;
  }

  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [role="textbox"]'
    )
  );
}

/**
 * Lumi desktop keyboard shortcuts.
 *
 * Space        -> play / pause
 * Ctrl+Right   -> next track
 * Ctrl+Left    -> previous track
 * Escape       -> optional close/back action
 * Ctrl+Q       -> optional queue toggle
 *
 * Shortcuts are ignored while the user is typing in an editable control.
 */
export function useKeyboard({
  enabled = true,
  onPlayPause,
  onNext,
  onPrevious,
  onEscape,
  onQueueToggle,
}: UseKeyboardOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;

      if (event.code === "Space" && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault();
        void onPlayPause?.();
        return;
      }

      if (event.ctrlKey && event.key === "ArrowRight") {
        event.preventDefault();
        void onNext?.();
        return;
      }

      if (event.ctrlKey && event.key === "ArrowLeft") {
        event.preventDefault();
        void onPrevious?.();
        return;
      }

      if (event.key === "Escape") {
        onEscape?.();
        return;
      }

      if (
        event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        !event.metaKey &&
        event.key.toLowerCase() === "q"
      ) {
        event.preventDefault();
        onQueueToggle?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    enabled,
    onPlayPause,
    onNext,
    onPrevious,
    onEscape,
    onQueueToggle,
  ]);
}

export default useKeyboard;
