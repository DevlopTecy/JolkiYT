import { type SyntheticEvent, useEffect, useState } from 'react';
import { getYouTubeThumbnailUrl } from '../lib/youtube';

type Quality = 'maxresdefault' | 'hqdefault' | 'mqdefault';

const QUALITY_ORDER: Quality[] = ['maxresdefault', 'hqdefault', 'mqdefault'];

interface YouTubeThumbnailProps {
  videoId: string;
  alt: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}

/**
 * Loads the highest-resolution YouTube thumbnail available.
 * YouTube returns a 120px placeholder when maxresdefault is missing, so naturalWidth is checked on load.
 */
export function YouTubeThumbnail({
  videoId,
  alt,
  loading = 'lazy',
  className,
}: YouTubeThumbnailProps) {
  const [qualityIndex, setQualityIndex] = useState(0);

  useEffect(() => {
    setQualityIndex(0);
  }, [videoId]);

  const quality = QUALITY_ORDER[qualityIndex] ?? 'mqdefault';

  function advanceFallback() {
    setQualityIndex((current) =>
      current < QUALITY_ORDER.length - 1 ? current + 1 : current,
    );
  }

  function handleLoad(event: SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget;
    if (quality === 'maxresdefault' && img.naturalWidth <= 120) {
      advanceFallback();
    }
  }

  return (
    <img
      src={getYouTubeThumbnailUrl(videoId, quality)}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      onLoad={handleLoad}
      onError={advanceFallback}
    />
  );
}
