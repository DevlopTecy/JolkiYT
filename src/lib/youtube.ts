const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts a strict 11-character YouTube video ID from common YouTube URL formats
 * (watch?v=, youtu.be/, shorts/, embed/, live/) or a bare 11-character ID.
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  let candidate: string | null = null;

  if (host === 'youtu.be') {
    candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    if (parsed.pathname === '/watch') {
      candidate = parsed.searchParams.get('v');
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const prefix = segments[0];
      if (prefix && ['embed', 'shorts', 'live', 'v'].includes(prefix)) {
        candidate = segments[1] ?? null;
      }
    }
  }

  return candidate && YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
}

export function isValidYouTubeId(id: string): boolean {
  return YOUTUBE_ID_PATTERN.test(id);
}

export function getCanonicalYouTubeUrl(videoId: string): string {
  if (!isValidYouTubeId(videoId)) return '';
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function getYouTubeThumbnailUrl(videoId: string, quality: 'hqdefault' | 'mqdefault' | 'maxresdefault' = 'hqdefault'): string {
  if (!isValidYouTubeId(videoId)) return '';
  return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
}

export function getYouTubeEmbedUrl(videoId: string, autoplay = true): string {
  if (!isValidYouTubeId(videoId)) return '';
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
  });
  if (autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Fetches a YouTube video title via noembed.com (CORS-enabled oEmbed aggregator).
 * Returns null if the service is unreachable or returns no title.
 */
export async function fetchYouTubeTitle(videoId: string, fetchImpl: typeof fetch = fetch): Promise<string | null> {
  if (!isValidYouTubeId(videoId)) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const targetUrl = getCanonicalYouTubeUrl(videoId);
    const endpoint = `https://noembed.com/embed?url=${encodeURIComponent(targetUrl)}`;
    const response = await fetchImpl(endpoint, { signal: controller.signal });
    if (!response.ok) return null;
    const data = (await response.json()) as { title?: unknown; error?: unknown };
    if (typeof data.title === 'string' && data.title.trim().length > 0 && !data.error) {
      return data.title.trim();
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
