import { isSafeHttpsUrl } from './files';
import { getCanonicalYouTubeUrl, isValidYouTubeId } from './youtube';
import type { PostFile, PostsDocument, VideoPost } from '../types';

export function createEmptyDocument(): PostsDocument {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    posts: [],
  };
}

function normalizeFile(raw: unknown): PostFile | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : null;
  const name = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : null;
  const source = item.source === 'external' ? 'external' : item.source === 'github' ? 'github' : null;
  if (!id || !name || !source) return null;

  const size = typeof item.size === 'number' && Number.isFinite(item.size) && item.size >= 0 ? item.size : null;
  const mime = typeof item.mime === 'string' ? item.mime : 'application/octet-stream';

  if (source === 'github') {
    if (typeof item.path !== 'string' || !item.path.trim() || item.path.includes('..')) return null;
    return {
      id,
      name,
      size,
      mime,
      source: 'github',
      path: item.path.trim(),
      sha: typeof item.sha === 'string' ? item.sha : undefined,
    };
  }

  if (typeof item.url !== 'string' || !isSafeHttpsUrl(item.url)) return null;
  return {
    id,
    name,
    size,
    mime,
    source: 'external',
    url: item.url.trim(),
  };
}

function normalizePost(raw: unknown): VideoPost | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : null;
  const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : null;
  const youtubeId = typeof item.youtubeId === 'string' ? item.youtubeId.trim() : '';
  if (!id || !title || !isValidYouTubeId(youtubeId)) return null;

  const youtubeUrl =
    typeof item.youtubeUrl === 'string' && isSafeHttpsUrl(item.youtubeUrl)
      ? item.youtubeUrl.trim()
      : getCanonicalYouTubeUrl(youtubeId);

  const description = typeof item.description === 'string' ? item.description : '';
  const steps = Array.isArray(item.steps)
    ? item.steps
        .filter((entry): entry is string => typeof entry === 'string')
        .map((entry) => entry.trim())
        .filter(Boolean)
    : undefined;
  const pinned = Boolean(item.pinned);
  const createdAt =
    typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
      ? item.createdAt
      : new Date().toISOString();
  const updatedAt =
    typeof item.updatedAt === 'string' && !Number.isNaN(Date.parse(item.updatedAt))
      ? item.updatedAt
      : undefined;
  const files = Array.isArray(item.files)
    ? item.files.map(normalizeFile).filter((f): f is PostFile => f !== null)
    : [];

  return {
    id,
    title,
    youtubeUrl,
    youtubeId,
    description,
    ...(steps && steps.length > 0 ? { steps } : {}),
    pinned,
    createdAt,
    updatedAt,
    files,
  };
}

export function normalizePostsDocument(raw: unknown): PostsDocument {
  if (!raw || typeof raw !== 'object') {
    return createEmptyDocument();
  }
  const obj = raw as Record<string, unknown>;
  const posts = Array.isArray(obj.posts)
    ? obj.posts.map(normalizePost).filter((p): p is VideoPost => p !== null)
    : [];
  const updatedAt =
    typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
      ? obj.updatedAt
      : new Date().toISOString();
  return {
    version: 1,
    updatedAt,
    posts,
  };
}

export function sortPosts(posts: readonly VideoPost[]): VideoPost[] {
  return [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

export function filterPosts(posts: readonly VideoPost[], query: string): VideoPost[] {
  const needle = query.trim().toLowerCase();
  const sorted = sortPosts(posts);
  if (!needle) return sorted;

  return sorted.filter((post) => {
    const haystack = [post.title, post.description, ...post.files.map((f) => f.name)]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function formatPostDate(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return '';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(timestamp));
}
