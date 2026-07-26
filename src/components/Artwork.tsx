import React, { memo, useEffect, useMemo, useState } from "react";

export interface ArtworkProps {
  src?: string | null;
  fallback?: string;
  title?: string;
  size?: number | string;
  radius?: number;
  shadow?: boolean;
  className?: string;
  loading?: boolean;
  animated?: boolean;
  alt?: string;
}

const DEFAULT_FALLBACK = "/logo.png";

function Artwork({
  src,
  fallback = DEFAULT_FALLBACK,
  title,
  size = 340,
  radius = 26,
  shadow = true,
  className = "",
  loading = false,
  animated = true,
  alt,
}: ArtworkProps) {
  const [image, setImage] = useState(src || fallback);

  useEffect(() => {
    setImage(src || fallback);
  }, [src, fallback]);

  const dimension = useMemo(() => {
    return typeof size === "number"
      ? {
          width: `${size}px`,
          height: `${size}px`,
        }
      : {
          width: size,
          height: size,
        };
  }, [size]);

  return (
    <div
      className={`lumi-artwork-wrapper ${className}`}
      style={dimension}
    >
      <div
        className={[
          "lumi-artwork",
          animated ? "lumi-artwork-animated" : "",
          shadow ? "lumi-artwork-shadow" : "",
        ].join(" ")}
        style={{
          borderRadius: radius,
        }}
      >
        {loading ? (
          <div className="lumi-artwork-loading">
            <div className="lumi-artwork-spinner" />
          </div>
        ) : (
          <img
            src={image}
            alt={alt ?? title ?? "Album Artwork"}
            draggable={false}
            onError={() => {
              if (image !== fallback) {
                setImage(fallback);
              }
            }}
          />
        )}
      </div>

      {title && (
        <div className="lumi-artwork-title">
          {title}
        </div>
      )}
    </div>
  );
}

export default memo(Artwork);