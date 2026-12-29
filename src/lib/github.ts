import { GITHUB_API_BASE, GITHUB_RAW_BASE, SITE_CONFIG } from '../config';
import type { PostsDocument } from '../types';
import { base64ToUtf8, encodeRepoPath, fileToBase64, utf8ToBase64 } from './files';
import { createEmptyDocument, normalizePostsDocument } from './posts';

export class GitHubApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
  }
}

export interface StoredToken {
  token: string;
  remember: boolean;
}

export function loadStoredToken(): StoredToken | null {
  try {
    const persistent = localStorage.getItem(SITE_CONFIG.tokenStorageKey);
    if (persistent) return { token: persistent, remember: true };
    const session = sessionStorage.getItem(SITE_CONFIG.tokenStorageKey);
    if (session) return { token: session, remember: false };
    return null;
  } catch {
    return null;
  }
}

export function saveStoredToken(token: string, remember: boolean): void {
  clearStoredToken();
  const trimmed = token.trim();
  if (!trimmed) return;
  try {
    if (remember) {
      localStorage.setItem(SITE_CONFIG.tokenStorageKey, trimmed);
    } else {
      sessionStorage.setItem(SITE_CONFIG.tokenStorageKey, trimmed);
    }
  } catch {
    // Storage may be unavailable in restricted contexts; caller keeps token in memory.
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(SITE_CONFIG.tokenStorageKey);
    sessionStorage.removeItem(SITE_CONFIG.tokenStorageKey);
  } catch {
    // Ignore storage cleanup errors.
  }
}

function buildHeaders(token: string, extra?: Record<string, string>): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    ...extra,
  };
}

function mapStatusMessage(status: number, fallback: string): string {
  if (status === 401) return 'Invalid or expired GitHub token. Create a new fine-grained token.';
  if (status === 403) return 'Token lacks write permission for JolkiYT (needs Contents: Read and write).';
  if (status === 404) return 'Repository or file not found. Check token repository access.';
  if (status === 409) return 'Newer changes exist on GitHub. Refresh and try saving again.';
  if (status === 413) return 'File payload is too large for the GitHub Contents API.';
  if (status === 422) return 'GitHub rejected this request. Check file name and size.';
  return fallback;
}

function repoContentsUrl(repoPath: string): string {
  return `${GITHUB_API_BASE}/repos/${SITE_CONFIG.repoOwner}/${SITE_CONFIG.repoName}/contents/${encodeRepoPath(repoPath)}`;
}

export interface RepoAccessInfo {
  fullName: string;
  canPush: boolean;
  defaultBranch: string;
}

export async function verifyRepoAccess(token: string, fetchImpl: typeof fetch = fetch): Promise<RepoAccessInfo> {
  const response = await fetchImpl(
    `${GITHUB_API_BASE}/repos/${SITE_CONFIG.repoOwner}/${SITE_CONFIG.repoName}`,
    {
      headers: buildHeaders(token),
      cache: 'no-store',
    },
  );

  if (!response.ok) {
    throw new GitHubApiError(
      mapStatusMessage(response.status, `GitHub returned HTTP ${response.status}.`),
      response.status,
    );
  }

  const data = (await response.json()) as {
    full_name?: string;
    default_branch?: string;
    permissions?: { push?: boolean };
  };

  if (data.permissions && data.permissions.push === false) {
    throw new GitHubApiError(
      'This token is read-only. Enable Contents: Read and write on JolkiYT.',
      403,
    );
  }

  return {
    fullName: data.full_name ?? `${SITE_CONFIG.repoOwner}/${SITE_CONFIG.repoName}`,
    canPush: data.permissions?.push ?? true,
    defaultBranch: data.default_branch ?? SITE_CONFIG.branch,
  };
}

/**
 * Fetches public posts from raw.githubusercontent.com (no 60 req/hr API rate limit),
 * falling back to the local snapshot ./data/posts.json for offline/dev previews.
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

export interface AdminPostsResult {
  document: PostsDocument;
  sha: string | null;
}

/**
 * Always reads fresh data/posts.json directly from api.github.com so the owner
 * never edits against a stale CDN cache or outdated SHA.
 */
export async function fetchAdminPosts(token: string, fetchImpl: typeof fetch = fetch): Promise<AdminPostsResult> {
  const url = `${repoContentsUrl(SITE_CONFIG.postsPath)}?ref=${encodeURIComponent(SITE_CONFIG.branch)}`;
  const response = await fetchImpl(url, {
    headers: buildHeaders(token),
    cache: 'no-store',
  });

  if (response.status === 404) {
    return { document: createEmptyDocument(), sha: null };
  }

  if (!response.ok) {
    throw new GitHubApiError(
      mapStatusMessage(response.status, `Could not load posts (HTTP ${response.status}).`),
      response.status,
    );
  }

  const payload = (await response.json()) as { content?: string; sha?: string };
  if (!payload.content) {
    return { document: createEmptyDocument(), sha: payload.sha ?? null };
  }

  const decoded = base64ToUtf8(payload.content);
  const parsed: unknown = JSON.parse(decoded);
  return {
    document: normalizePostsDocument(parsed),
    sha: payload.sha ?? null,
  };
}

export async function savePostsDocument(
  token: string,
  document: PostsDocument,
  currentSha: string | null,
  message: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const updatedDoc: PostsDocument = {
    version: 1,
    updatedAt: new Date().toISOString(),
    posts: document.posts,
  };
  const body: Record<string, string> = {
    message,
    content: utf8ToBase64(`${JSON.stringify(updatedDoc, null, 2)}\n`),
    branch: SITE_CONFIG.branch,
  };
  if (currentSha) {
    body.sha = currentSha;
  }

  const response = await fetchImpl(repoContentsUrl(SITE_CONFIG.postsPath), {
    method: 'PUT',
    headers: buildHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new GitHubApiError(
      mapStatusMessage(response.status, `Failed to save posts (HTTP ${response.status}).`),
      response.status,
    );
  }

  const result = (await response.json()) as { content?: { sha?: string } };
  if (!result.content?.sha) {
    throw new GitHubApiError('Saved to GitHub, but response did not include updated SHA.', 500);
  }
  return result.content.sha;
}

function putJsonWithProgress(
  url: string,
  headers: Record<string, string>,
  bodyText: string,
  onProgress?: (percent: number) => void,
): Promise<{ status: number; responseText: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    for (const [key, value] of Object.entries(headers)) {
      xhr.setRequestHeader(key, value);
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      resolve({ status: xhr.status, responseText: xhr.responseText });
    };
    xhr.onerror = () => {
      reject(new Error('Network error while uploading file to GitHub.'));
    };
    xhr.send(bodyText);
  });
}

export async function uploadFileToRepo(
  token: string,
  repoPath: string,
  file: Blob,
  message: string,
  options?: {
    existingSha?: string;
    onProgress?: (percent: number) => void;
    fetchImpl?: typeof fetch;
  },
): Promise<{ sha: string; path: string }> {
  const base64Content = await fileToBase64(file);
  const bodyObj: Record<string, string> = {
    message,
    content: base64Content,
    branch: SITE_CONFIG.branch,
  };
  if (options?.existingSha) {
    bodyObj.sha = options.existingSha;
  }

  const url = repoContentsUrl(repoPath);
  const headers = buildHeaders(token, { 'Content-Type': 'application/json' });
  const bodyText = JSON.stringify(bodyObj);

  let status: number;
  let responseText: string;

  if (!options?.fetchImpl && typeof XMLHttpRequest !== 'undefined') {
    const xhrResult = await putJsonWithProgress(url, headers, bodyText, options?.onProgress);
    status = xhrResult.status;
    responseText = xhrResult.responseText;
  } else {
    const fetchImpl = options?.fetchImpl ?? fetch;
    const response = await fetchImpl(url, {
      method: 'PUT',
      headers,
      body: bodyText,
    });
    status = response.status;
    responseText = await response.text();
    options?.onProgress?.(100);
  }

  if (status < 200 || status >= 300) {
    throw new GitHubApiError(
      mapStatusMessage(status, `File upload failed (HTTP ${status}).`),
      status,
    );
  }

  const parsed = JSON.parse(responseText) as { content?: { sha?: string; path?: string } };
  const sha = parsed.content?.sha;
  if (!sha) {
    throw new GitHubApiError('File uploaded, but GitHub did not return its SHA.', 500);
  }
  return { sha, path: parsed.content?.path ?? repoPath };
}

export async function deleteFileFromRepo(
  token: string,
  repoPath: string,
  knownSha: string | undefined,
  message: string,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  let sha = knownSha;
  if (!sha) {
    const lookup = await fetchImpl(
      `${repoContentsUrl(repoPath)}?ref=${encodeURIComponent(SITE_CONFIG.branch)}`,
      { headers: buildHeaders(token), cache: 'no-store' },
    );
    if (lookup.status === 404) return;
    if (!lookup.ok) {
      throw new GitHubApiError(
        mapStatusMessage(lookup.status, `Could not locate file to delete (HTTP ${lookup.status}).`),
        lookup.status,
      );
    }
    const info = (await lookup.json()) as { sha?: string };
    sha = info.sha;
  }

  if (!sha) return;

  const response = await fetchImpl(repoContentsUrl(repoPath), {
    method: 'DELETE',
    headers: buildHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      message,
      sha,
      branch: SITE_CONFIG.branch,
    }),
  });

  if (response.status === 404) return;
  if (!response.ok) {
    throw new GitHubApiError(
      mapStatusMessage(response.status, `Could not delete file (HTTP ${response.status}).`),
      response.status,
    );
  }
}
