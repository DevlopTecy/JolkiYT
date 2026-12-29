import { describe, expect, it } from 'vitest';
import { filterPosts, normalizePostsDocument, sortPosts } from '../posts';
import type { VideoPost } from '../../types';

const SAMPLE_POSTS: VideoPost[] = [
  {
    id: 'p1',
    title: 'Windows Speed Tweaks',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    description: 'Clean optimization script pack',
    pinned: false,
    createdAt: '2026-12-20T10:00:00.000Z',
    files: [
      { id: 'f1', name: 'tweaks.zip', size: 1024, mime: 'application/zip', source: 'github', path: 'files/p1/tweaks.zip' },
    ],
  },
  {
    id: 'p2',
    title: 'Color Grading Starter LUTs',
    youtubeUrl: 'https://www.youtube.com/watch?v=AbCdEf12345',
    youtubeId: 'AbCdEf12345',
    description: 'My editing presets for DaVinci',
    pinned: true,
    createdAt: '2026-12-01T10:00:00.000Z',
    files: [
      { id: 'f2', name: 'jolki-luts.cube', size: 4096, mime: 'application/octet-stream', source: 'github', path: 'files/p2/jolki-luts.cube' },
      { id: 'f3', name: 'Mirror link', size: 999999, mime: 'text/uri-list', source: 'external', url: 'https://example.com/mirror' },
    ],
  },
];

describe('posts helpers', () => {
  it('normalizes valid posts and drops malformed/unsafe entries', () => {
    const doc = normalizePostsDocument({
      version: 1,
      updatedAt: '2026-12-29T00:00:00.000Z',
      posts: [
        SAMPLE_POSTS[0],
        { id: 'bad-yt', title: 'Bad', youtubeId: 'short', files: [] },
        {
          id: 'unsafe-files',
          title: 'Mixed files',
          youtubeId: 'AbCdEf12345',
          files: [
            { id: 'ok', name: 'safe.txt', source: 'github', path: 'files/x/safe.txt', size: 12 },
            { id: 'trav', name: 'bad.txt', source: 'github', path: '../secret.txt', size: 12 },
            { id: 'js', name: 'xss', source: 'external', url: 'javascript:alert(1)', size: null },
          ],
        },
      ],
    });

    expect(doc.posts).toHaveLength(2);
    expect(doc.posts[1].files).toHaveLength(1);
    expect(doc.posts[1].files[0].id).toBe('ok');
  });

  it('sorts pinned posts first, then newest date first', () => {
    const sorted = sortPosts(SAMPLE_POSTS);
    expect(sorted.map((p) => p.id)).toEqual(['p2', 'p1']);
  });

  it('filters by query including file names', () => {
    expect(filterPosts(SAMPLE_POSTS, 'cube').map((p) => p.id)).toEqual(['p2']);
    expect(filterPosts(SAMPLE_POSTS, 'windows').map((p) => p.id)).toEqual(['p1']);
    expect(filterPosts(SAMPLE_POSTS, 'missing')).toEqual([]);
  });

  it('preserves optional steps while working without them', () => {
    const doc = normalizePostsDocument({
      version: 1,
      updatedAt: '2026-12-29T00:00:00.000Z',
      posts: [
        { ...SAMPLE_POSTS[0], steps: ['  Step one  ', '', 'Step two'] },
        { ...SAMPLE_POSTS[1] },
      ],
    });
    expect(doc.posts[0].steps).toEqual(['Step one', 'Step two']);
    expect(doc.posts[1].steps).toBeUndefined();
  });
});
