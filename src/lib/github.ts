import { GITHUB_RAW_BASE, SITE_CONFIG } from '../config';
import type { PostsDocument } from '../types';
import { encodeRepoPath } from './files';
import { createEmptyDocument, normalizePostsDocument } from './posts';

/**
 * Fetches public posts from raw.githubusercontent.com (no 60 req/hr API rate limit),
 * falling back to the bundled ./data/posts.json snapshot if offline or unavailable.
 */
export async function fetchPublicPosts(fetchImpl: typeof fetch = fetch): Promise<PostsDocument> {
  const bucket = Math.floor(Date.now() / 60_000);
  const rawUrl = `${GITHUB_RAW_BASE}/${encodeRepoPath(SITE_CONFIG.postsPath)}?t=${bucket}`;

  try {
    const response = await fetchImpl(rawUrl, { cache: 'no-cache' });
    if (response.ok) {
      const json: unknown = await response.json();
      return normalizePostsDocument(json);
    }
  } catch {
    // Fall back to bundled snapshot below.
  }

  const fallback = await fetchImpl(`./${SITE_CONFIG.postsPath}?t=${bucket}`, { cache: 'no-cache' });
  if (fallback.status === 404) {
    return createEmptyDocument();
  }
  if (!fallback.ok) {
    throw new Error('Could not load posts from GitHub right now.');
  }
  const json: unknown = await fallback.json();
  return normalizePostsDocument(json);
}
