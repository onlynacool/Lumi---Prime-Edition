import React, {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export interface SeekBarProps {
  value: number;
  duration: number;
  buffered?: number;

  disabled?: boolean;

  onSeekStart?: () => void;
  onSeek?: (value: number) => void;
  onSeekEnd?: (value: number) => void;

  className?: string;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function SeekBar({
  value,
  duration,
  buffered = 0,

  disabled = false,

  onSeekStart,
  onSeek,
  onSeekEnd,

  className = "",
}: SeekBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const [dragging, setDragging] = useState(false);

  const [dragValue, setDragValue] = useState(value);

  useEffect(() => {
    if (!dragging) {
      setDragValue(value);
    }
  }, [value, dragging]);

  const percentage =
    duration > 0 ? (dragValue / duration) * 100 : 0;

  const bufferedPercentage =
    duration > 0 ? (buffered / duration) * 100 : 0;

  const getValue = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return value;

      const rect = trackRef.current.getBoundingClientRect();

      const x = clamp(
        clientX - rect.left,
        0,
        rect.width
      );

      return (x / rect.width) * duration;
    },
    [duration, value]
  );

  const update = useCallback(
    (clientX: number) => {
      const next = getValue(clientX);

      setDragValue(next);

      onSeek?.(next);
    },
    [getValue, onSeek]
  );

  const stopDragging = useCallback(
    (clientX: number) => {
      const next = getValue(clientX);

      setDragging(false);

      setDragValue(next);

      onSeekEnd?.(next);
    },
    [getValue, onSeekEnd]
  );

  useEffect(() => {
    function mouseMove(e: MouseEvent) {
      if (!dragging) return;

      update(e.clientX);
    }

    function mouseUp(e: MouseEvent) {
      if (!dragging) return;

      stopDragging(e.clientX);
    }

    window.addEventListener("mousemove", mouseMove);

    window.addEventListener("mouseup", mouseUp);

    return () => {
      window.removeEventListener(
        "mousemove",
        mouseMove
      );

      window.removeEventListener(
        "mouseup",
        mouseUp
      );
    };
  }, [dragging, stopDragging, update]);

  return (
    <div
      className={`lumi-seekbar ${className} ${
        disabled ? "disabled" : ""
      }`}
    >
      <div
        ref={trackRef}
        className="lumi-seekbar-track"
        onMouseDown={(e) => {
          if (disabled) return;

          setDragging(true);

          onSeekStart?.();

          update(e.clientX);
        }}
      >
        <div
          className="lumi-seekbar-buffer"
          style={{
            width: `${bufferedPercentage}%`,
          }}
        />

        <div
          className="lumi-seekbar-progress"
          style={{
            width: `${percentage}%`,
          }}
        />

        <div
          className="lumi-seekbar-thumb"
          style={{
            left: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

export default memo(SeekBar);