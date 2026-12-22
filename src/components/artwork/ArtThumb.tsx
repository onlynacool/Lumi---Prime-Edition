import { memo, useEffect, useRef, useState } from 'react';
import { getDefaultArt } from '../../utils/artwork';

type Props = {
  cover: string | null;
  songId?: string;
  defaultArts: string[];
  className?: string;
  alt?: string;
  inList?: boolean;
};

// The library includes animated GIFs. Drop distant row images as well as deferring their first load.
const listeners = new WeakMap<Element, (visible: boolean) => void>();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) listeners.get(entry.target)?.(entry.isIntersecting);
}, { rootMargin: '192px', scrollMargin: '192px' } as IntersectionObserverInit);

function ArtThumb({ cover, songId, defaultArts, className = 'w-full h-full', alt = '', inList = false }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const [visible, setVisible] = useState(!inList);
  useEffect(() => {
    if (!inList) return;
    const node = image.current!;
    listeners.set(node, setVisible);
    observer.observe(node);
    return () => {
      observer.unobserve(node);
      listeners.delete(node);
    };
  }, [inList]);

  const fallback = getDefaultArt(songId, defaultArts);
  return (
    <img ref={image} decoding="async" loading={inList ? undefined : "eager"} src={visible ? cover || fallback : undefined}
      alt={alt} className={`object-cover bg-zinc-900 ${className}`}
      onError={event => {
        if (event.currentTarget.getAttribute('src') !== fallback) event.currentTarget.src = fallback;
      }} />
  );
}

export default memo(ArtThumb);
