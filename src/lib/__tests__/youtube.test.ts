import { describe, expect, it, vi } from 'vitest';
import {
  extractYouTubeId,
  fetchYouTubeTitle,
  getCanonicalYouTubeUrl,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from '../youtube';

describe('youtube helpers', () => {
  it('extracts valid IDs from supported URL formats and bare IDs', () => {
    expect(extractYouTubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?si=abc123')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/shorts/AbCdEf12345')).toBe('AbCdEf12345');
    expect(extractYouTubeId('https://www.youtube.com/embed/AbCdEf12345')).toBe('AbCdEf12345');
    expect(extractYouTubeId('https://www.youtube.com/live/AbCdEf12345')).toBe('AbCdEf12345');
    expect(extractYouTubeId('https://m.youtube.com/watch?v=AbCdEf12345')).toBe('AbCdEf12345');
  });

  it('rejects invalid URLs and non-YouTube hosts', () => {
    expect(extractYouTubeId('')).toBeNull();
    expect(extractYouTubeId('not-valid')).toBeNull();
    expect(extractYouTubeId('too-long-to-be-a-video-id')).toBeNull();
    expect(extractYouTubeId('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(extractYouTubeId('https://www.youtube.com/@JolkiYT/videos')).toBeNull();
    expect(extractYouTubeId('javascript:alert(1)')).toBeNull();
  });

  it('builds canonical, thumbnail, and privacy-enhanced embed URLs', () => {
    expect(getCanonicalYouTubeUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(getYouTubeThumbnailUrl('dQw4w9WgXcQ')).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
    expect(getYouTubeEmbedUrl('dQw4w9WgXcQ', true)).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&autoplay=1',
    );
    expect(getYouTubeEmbedUrl('invalid')).toBe('');
  });

  it('fetches video title via noembed and handles errors cleanly', async () => {
    const okFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ title: '  My Awesome Video  ' }), { status: 200 }),
    );
    await expect(fetchYouTubeTitle('dQw4w9WgXcQ', okFetch)).resolves.toBe('My Awesome Video');

    const errFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Not found' }), { status: 404 }),
    );
    await expect(fetchYouTubeTitle('dQw4w9WgXcQ', errFetch)).resolves.toBeNull();
  });
});
