import { GITHUB_RAW_BASE } from '../config';
import type { PostFile } from '../types';

const RISKY_EXTENSIONS = new Set([
  'exe', 'msi', 'msix', 'dmg', 'pkg', 'appimage', 'deb', 'rpm',
  'bat', 'cmd', 'ps1', 'sh', 'vbs', 'js', 'jar', 'apk', 'com', 'scr',
  'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso',
]);

const RISKY_MIME_TOKENS = [
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-sh',
  'application/x-bat',
  'application/zip',
  'application/x-zip-compressed',
  'application/x-rar-compressed',
  'application/x-7z-compressed',
  'application/gzip',
  'application/x-tar',
  'application/vnd.android.package-archive',
];

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return 'Size unknown';
  }
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  if (exponent === 0) return `${Math.round(value)} B`;
  return `${value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[exponent]}`;
}

export function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getExternalHostname(raw: string): string {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' ? parsed.hostname : '';
  } catch {
    return '';
  }
}

export function sanitizeDownloadFilename(rawName: string): string {
  const leaf = rawName.split(/[/\\]/).pop() ?? 'download';
  const cleaned = leaf
    .replace(/[\u0000-\u001F\u007F<>:"/\\|?*]+/g, '-')
    .replace(/\.\.+/g, '.')
    .replace(/^[\s.]+|[\s.]+$/g, '')
    .trim();

  if (!cleaned) return 'download';
  return cleaned.slice(0, 120);
}

export function getFileExtensionLabel(name: string, source: PostFile['source']): string {
  const dotIndex = name.lastIndexOf('.');
  if (dotIndex > 0 && dotIndex < name.length - 1) {
    const ext = name.slice(dotIndex + 1).toLowerCase();
    if (ext.length <= 8 && /^[a-z0-9]+$/.test(ext)) {
      return ext.toUpperCase();
    }
  }
  return source === 'external' ? 'LINK' : 'FILE';
}

export function isArchiveOrExecutable(file: Pick<PostFile, 'name' | 'mime' | 'source'>): boolean {
  if (file.source === 'external') return false;
  const dotIndex = file.name.lastIndexOf('.');
  const ext = dotIndex > 0 ? file.name.slice(dotIndex + 1).toLowerCase() : '';
  if (RISKY_EXTENSIONS.has(ext)) return true;
  const mimeLower = file.mime.toLowerCase();
  return RISKY_MIME_TOKENS.some((token) => mimeLower.includes(token));
}

export function encodeRepoPath(repoPath: string): string {
  return repoPath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function getFileDownloadUrl(file: PostFile): string {
  if (file.source === 'external') {
    return file.url && isSafeHttpsUrl(file.url) ? file.url : '';
  }
  if (!file.path || file.path.includes('..')) return '';
  return `${GITHUB_RAW_BASE}/${encodeRepoPath(file.path)}`;
}

function triggerAnchorDownload(href: string, filename: string, newTab = false): void {
  const anchor = document.createElement('a');
  anchor.href = href;
  if (newTab) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  } else {
    anchor.download = sanitizeDownloadFilename(filename);
  }
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/**
 * Downloads a GitHub-hosted file as a Blob so the browser saves it with a sanitized filename
 * and reports streaming progress. Falls back to opening the HTTPS URL in a new tab on error.
 */
export async function downloadPostFile(
  file: PostFile,
  onProgress?: (percent: number | null) => void,
): Promise<'downloaded' | 'opened'> {
  const url = getFileDownloadUrl(file);
  if (!url || !isSafeHttpsUrl(url)) {
    throw new Error('Download link is invalid.');
  }

  if (file.source === 'external') {
    triggerAnchorDownload(url, file.name, true);
    return 'opened';
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const totalHeader = response.headers.get('content-length');
    const total = totalHeader ? Number(totalHeader) : file.size ?? 0;

    if (!response.body) {
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      triggerAnchorDownload(objectUrl, file.name, false);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
      onProgress?.(100);
      return 'downloaded';
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        if (total > 0) {
          onProgress?.(Math.min(99, Math.round((loaded / total) * 100)));
        } else {
          onProgress?.(null);
        }
      }
    }

    const blobParts = chunks.map((chunk) => {
      const copy = new Uint8Array(chunk.byteLength);
      copy.set(chunk);
      return copy.buffer;
    });
    const blob = new Blob(blobParts, { type: file.mime || 'application/octet-stream' });
    const objectUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(objectUrl, file.name, false);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
    onProgress?.(100);
    return 'downloaded';
  } catch {
    triggerAnchorDownload(url, file.name, true);
    return 'opened';
  }
}
