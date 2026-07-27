import { useEffect, useState } from 'react';

export function useDefaultArtwork() {
  const [defaultArts, setDefaultArts] = useState<string[]>(['/logo.png']);
  useEffect(() => {
    let cancelled = false;
    const discover = async () => {
      try {
        const result = await window.lumiAPI.listDefaultArt();
        const files = result?.files ?? [];
        const found = files.filter(file => /\.(gif|png|jpe?g|webp)$/i.test(file))
          .map(file => `./default%20album/${encodeURIComponent(file)}`);
        if (!cancelled && found.length > 0) setDefaultArts(found);
      } catch (error) { console.error('Failed to discover default album art:', error); }
    };
    void discover();
    return () => { cancelled = true; };
  }, []);
  return defaultArts;
}
