import { useCallback, useEffect, useMemo, useState } from "react";
import type { LumiSong } from "../types";

export interface UseArtworkOptions {
  /**
   * Public-folder artwork files that can be used when a song has no embedded
   * or explicit cover. Paths should normally begin with "/".
   */
  defaultArtworks?: string[];

  /**
   * Final fallback if neither the song artwork nor a default artwork can load.
   */
  fallback?: string;
}

const DEFAULT_FALLBACK = "/logo.png";

const DEFAULT_ARTWORKS = [
  "/album-art/default-1.jpg",
  "/album-art/default-2.jpeg",
  "/album-art/default-3.png",
  "/album-art/default-4.jpg",
];

function normalizeArtworkPath(value?: string | null): string | null {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Keep URLs, data URLs, blob URLs and file-style URLs untouched.
  if (
    /^(https?:|data:|blob:|file:|asset:)/i.test(trimmed)
  ) {
    return trimmed;
  }

  // Vite/Electron public assets are addressed from the public root.
  if (trimmed.startsWith("/")) return trimmed;

  return `/${trimmed.replace(/^\.?\//, "")}`;
}

function hashString(value: string): number {
  let hash = 2166136261;

  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function chooseDefaultArtwork(
  song: LumiSong | null | undefined,
  artworks: string[]
): string | null {
  if (!artworks.length) return null;

  const identity =
    song?.id ||
    `${song?.title ?? ""}|${song?.artist ?? ""}|${song?.album ?? ""}`;

  const index = hashString(identity || "lumi") % artworks.length;
  return artworks[index];
}

export function useArtwork({
  defaultArtworks = DEFAULT_ARTWORKS,
  fallback = DEFAULT_FALLBACK,
}: UseArtworkOptions = {}) {
  const normalizedDefaults = useMemo(
    () =>
      defaultArtworks
        .map(normalizeArtworkPath)
        .filter((value): value is string => Boolean(value)),
    [defaultArtworks]
  );

  const normalizedFallback =
    normalizeArtworkPath(fallback) ?? DEFAULT_FALLBACK;

  const resolveArtwork = useCallback(
    (song?: LumiSong | null): string => {
      const explicit = normalizeArtworkPath(song?.cover);

      if (explicit) return explicit;

      return (
        chooseDefaultArtwork(song, normalizedDefaults) ??
        normalizedFallback
      );
    },
    [normalizedDefaults, normalizedFallback]
  );

  const resolveFallback = useCallback(
    (song?: LumiSong | null): string => {
      return (
        chooseDefaultArtwork(song, normalizedDefaults) ??
        normalizedFallback
      );
    },
    [normalizedDefaults, normalizedFallback]
  );

  return {
    defaultArtworks: normalizedDefaults,
    fallback: normalizedFallback,
    resolveArtwork,
    resolveFallback,
  };
}

/**
 * Optional per-image helper.
 *
 * If an explicit/embedded artwork URL fails, this swaps to the deterministic
 * default artwork for the song. If that also fails, it swaps to the final
 * fallback image.
 */
export function useResolvedArtwork(
  song: LumiSong | null | undefined,
  options: UseArtworkOptions = {}
) {
  const artwork = useArtwork(options);

  const preferred = useMemo(
    () => artwork.resolveArtwork(song),
    [artwork, song]
  );

  const defaultForSong = useMemo(
    () => artwork.resolveFallback(song),
    [artwork, song]
  );

  const [src, setSrc] = useState(preferred);

  useEffect(() => {
    setSrc(preferred);
  }, [preferred]);

  const onError = useCallback(() => {
    setSrc((current) => {
      if (
        current !== defaultForSong &&
        defaultForSong !== preferred
      ) {
        return defaultForSong;
      }

      if (current !== artwork.fallback) {
        return artwork.fallback;
      }

      return current;
    });
  }, [artwork.fallback, defaultForSong, preferred]);

  return {
    src,
    onError,
    fallback: defaultForSong,
  };
}

export default useArtwork;
