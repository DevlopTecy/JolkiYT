import { describe, expect, it, vi } from 'vitest';
import { fetchPublicPosts } from '../github';
import type { PostsDocument } from '../../types';

describe('fetchPublicPosts', () => {
  it('loads posts directly from raw.githubusercontent.com', async () => {
    const sampleDoc: PostsDocument = { version: 1, updatedAt: '2026-12-29T00:00:00.000Z', posts: [] };
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(sampleDoc), { status: 200 }));

    const result = await fetchPublicPosts(mockFetch);
    expect(result.posts).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('falls back to local snapshot when raw.githubusercontent.com fails', async () => {
    const sampleDoc: PostsDocument = { version: 1, updatedAt: '2026-12-29T00:00:00.000Z', posts: [] };
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(new Response(JSON.stringify(sampleDoc), { status: 200 }));

    const result = await fetchPublicPosts(mockFetch);
    expect(result.posts).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
