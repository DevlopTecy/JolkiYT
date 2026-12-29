import { describe, expect, it, vi } from 'vitest';
import {
  buildCounterKey,
  fetchDownloadCount,
  fetchDownloadCounts,
  formatDownloadCount,
  getPostTotalDownloads,
  incrementDownloadCount,
} from '../counters';

describe('download counter helpers', () => {
  it('builds safe Abacus counter keys', () => {
    expect(buildCounterKey('How To Build!', 'rgb skill.md')).toBe('dl-how-to-build-rgb-skill-md');
    expect(buildCounterKey('post-1', 'f1')).toBe('dl-post-1-f1');
  });

  it('formats download counts concisely', () => {
    expect(formatDownloadCount(0)).toBe('0');
    expect(formatDownloadCount(42)).toBe('42');
    expect(formatDownloadCount(1000)).toBe('1k');
    expect(formatDownloadCount(1250)).toBe('1.3k');
    expect(formatDownloadCount(15400)).toBe('15k');
  });

  it('maps 404 to 0, parses 200 value, and returns null on network errors', async () => {
    const missingFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 404 }));
    await expect(fetchDownloadCount('dl-p1-f1', missingFetch)).resolves.toBe(0);

    const okFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ value: 17 }), { status: 200 }),
    );
    await expect(fetchDownloadCount('dl-p1-f1', okFetch)).resolves.toBe(17);

    const failFetch = vi.fn<typeof fetch>().mockRejectedValue(new Error('offline'));
    await expect(fetchDownloadCount('dl-p1-f1', failFetch)).resolves.toBeNull();
  });

  it('increments counts via /hit and omits failed keys in batch fetch', async () => {
    const hitFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ value: 18 }), { status: 200 }),
    );
    await expect(incrementDownloadCount('dl-p1-f1', hitFetch)).resolves.toBe(18);
    expect(hitFetch).toHaveBeenCalledWith(
      expect.stringContaining('/hit/devloptecy-jolkiyt/dl-p1-f1'),
      expect.anything(),
    );

    const batchFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ value: 5 }), { status: 200 }))
      .mockRejectedValueOnce(new Error('timeout'));

    await expect(fetchDownloadCounts(['k1', 'k2'], batchFetch)).resolves.toEqual({ k1: 5 });
  });

  it('sums post downloads and returns null when all file counts are unavailable', () => {
    const lookup = new Map<string, number | null>([
      ['p1:f1', 2],
      ['p1:f2', 3],
      ['p2:f1', null],
    ]);
    const getCount = (postId: string, fileId: string) => lookup.get(`${postId}:${fileId}`) ?? null;
    expect(getPostTotalDownloads('p1', ['f1', 'f2'], getCount)).toBe(5);
    expect(getPostTotalDownloads('p2', ['f1'], getCount)).toBeNull();
  });
});
