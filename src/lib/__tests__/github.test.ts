import { describe, expect, it, vi } from 'vitest';
import { utf8ToBase64 } from '../files';
import {
  deleteFileFromRepo,
  fetchAdminPosts,
  fetchPublicPosts,
  GitHubApiError,
  savePostsDocument,
  uploadFileToRepo,
  verifyRepoAccess,
} from '../github';
import type { PostsDocument } from '../../types';

describe('github API client', () => {
  it('rejects read-only tokens in verifyRepoAccess', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ full_name: 'DevlopTecy/JolkiYT', permissions: { push: false } }), { status: 200 }),
    );
    await expect(verifyRepoAccess('pat_test', mockFetch)).rejects.toThrow(/read-only/i);
  });

  it('accepts push-capable tokens in verifyRepoAccess', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({ full_name: 'DevlopTecy/JolkiYT', default_branch: 'main', permissions: { push: true } }),
        { status: 200 },
      ),
    );
    const info = await verifyRepoAccess('pat_test', mockFetch);
    expect(info.canPush).toBe(true);
    expect(info.fullName).toBe('DevlopTecy/JolkiYT');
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

  it('reads fresh admin posts and handles missing file (404)', async () => {
    const notFoundFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 404 }));
    const empty = await fetchAdminPosts('pat_test', notFoundFetch);
    expect(empty.sha).toBeNull();
    expect(empty.document.posts).toEqual([]);

    const payload = { version: 1, updatedAt: '2026-12-29T00:00:00.000Z', posts: [] };
    const okFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ sha: 'abc123', content: utf8ToBase64(JSON.stringify(payload)) }), { status: 200 }),
    );
    const loaded = await fetchAdminPosts('pat_test', okFetch);
    expect(loaded.sha).toBe('abc123');
    expect(loaded.document.posts).toEqual([]);
  });

  it('maps HTTP 409 conflicts clearly when saving posts.json', async () => {
    const conflictFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 409 }));
    await expect(
      savePostsDocument('pat_test', { version: 1, updatedAt: '', posts: [] }, 'old-sha', 'Update', conflictFetch),
    ).rejects.toMatchObject<Partial<GitHubApiError>>({ status: 409 });
  });

  it('uploads a file blob via PUT and returns its SHA and path', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ content: { sha: 'file-sha-1', path: 'files/p1/note.txt' } }), { status: 201 }),
    );
    const blob = new Blob(['hello jolkiyt'], { type: 'text/plain' });
    const result = await uploadFileToRepo('pat_test', 'files/p1/note.txt', blob, 'Upload note', {
      fetchImpl: mockFetch,
    });
    expect(result).toEqual({ sha: 'file-sha-1', path: 'files/p1/note.txt' });
  });

  it('deletes a file safely and ignores 404 already-removed files', async () => {
    const deleteFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }));
    await deleteFileFromRepo('pat_test', 'files/p1/note.txt', 'sha-1', 'Remove note', deleteFetch);
    expect(deleteFetch).toHaveBeenCalledWith(
      expect.stringContaining('files/p1/note.txt'),
      expect.objectContaining({ method: 'DELETE' }),
    );

    const missingFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 404 }));
    await expect(
      deleteFileFromRepo('pat_test', 'files/p1/gone.txt', 'sha-old', 'Remove gone', missingFetch),
    ).resolves.toBeUndefined();
  });
});
