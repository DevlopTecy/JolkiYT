import { SITE_CONFIG } from '../config';

function sanitizeSegment(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Produces a stable, URL-safe Abacus counter key for a file within a post.
 */
export function buildCounterKey(postId: string, fileId: string): string {
  const safePost = sanitizeSegment(postId).slice(0, 36) || 'post';
  const safeFile = sanitizeSegment(fileId).slice(0, 20) || 'file';
  return `dl-${safePost}-${safeFile}`;
}

export function formatDownloadCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '0';
  if (count < 1000) return `${Math.floor(count)}`;
  if (count < 10_000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  if (count < 1_000_000) return `${Math.floor(count / 1000)}k`;
  return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
}

export async function fetchDownloadCount(
  key: string,
  fetchImpl: typeof fetch = fetch,
): Promise<number | null> {
  const url = `${SITE_CONFIG.counterApiBase}/get/${encodeURIComponent(SITE_CONFIG.counterNamespace)}/${encodeURIComponent(key)}`;
  try {
    const response = await fetchImpl(url, { cache: 'no-store' });
    if (response.status === 404) return 0;
    if (!response.ok) return null;
    const data = (await response.json()) as { value?: unknown };
    return typeof data.value === 'number' && Number.isFinite(data.value) && data.value >= 0
      ? Math.floor(data.value)
      : null;
  } catch {
    return null;
  }
}

export async function incrementDownloadCount(
  key: string,
  fetchImpl: typeof fetch = fetch,
): Promise<number | null> {
  const url = `${SITE_CONFIG.counterApiBase}/hit/${encodeURIComponent(SITE_CONFIG.counterNamespace)}/${encodeURIComponent(key)}`;
  try {
    const response = await fetchImpl(url, { cache: 'no-store' });
    if (!response.ok) return null;
    const data = (await response.json()) as { value?: unknown };
    return typeof data.value === 'number' && Number.isFinite(data.value) && data.value >= 0
      ? Math.floor(data.value)
      : null;
  } catch {
    return null;
  }
}

export async function fetchDownloadCounts(
  keys: readonly string[],
  fetchImpl: typeof fetch = fetch,
): Promise<Record<string, number>> {
  const uniqueKeys = Array.from(new Set(keys));
  const results = await Promise.all(
    uniqueKeys.map(async (key) => [key, await fetchDownloadCount(key, fetchImpl)] as const),
  );
  const counts: Record<string, number> = {};
  for (const [key, value] of results) {
    if (value !== null) {
      counts[key] = value;
    }
  }
  return counts;
}

export function getPostTotalDownloads(
  postId: string,
  fileIds: readonly string[],
  getCount: (postId: string, fileId: string) => number | null,
): number | null {
  let hasAny = false;
  let total = 0;
  for (const fileId of fileIds) {
    const value = getCount(postId, fileId);
    if (value !== null) {
      hasAny = true;
      total += value;
    }
  }
  return hasAny ? total : null;
}
