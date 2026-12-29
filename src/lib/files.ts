import { GITHUB_RAW_BASE, SITE_CONFIG } from '../config';
import type { PostFile } from '../types';

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return 'Link';
  }
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  if (exponent === 0) return `${Math.round(value)} B`;
  return `${value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[exponent]}`;
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeFilename(rawName: string): string {
  const base = rawName.split(/[/\\]/).pop() ?? 'file';
  const cleaned = base
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\.\.+/g, '.')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!cleaned || cleaned === '.') {
    return 'file';
  }
  return cleaned.slice(0, 120);
}

export function deduplicateFilename(desired: string, existingNames: Iterable<string>): string {
  const taken = new Set(Array.from(existingNames, (n) => n.toLowerCase()));
  const safe = sanitizeFilename(desired);
  if (!taken.has(safe.toLowerCase())) return safe;

  const dotIndex = safe.lastIndexOf('.');
  const stem = dotIndex > 0 ? safe.slice(0, dotIndex) : safe;
  const ext = dotIndex > 0 ? safe.slice(dotIndex) : '';

  let counter = 2;
  while (taken.has(`${stem}-${counter}${ext}`.toLowerCase())) {
    counter += 1;
  }
  return `${stem}-${counter}${ext}`;
}

export interface FileValidationResult {
  ok: boolean;
  error?: string;
  warning?: string;
}

export function validateUploadFile(file: { name: string; size: number }): FileValidationResult {
  if (!file.name.trim()) {
    return { ok: false, error: 'File name is empty.' };
  }
  if (file.size > SITE_CONFIG.maxFileSizeBytes) {
    return {
      ok: false,
      error: `${file.name} is ${formatBytes(file.size)}. Maximum allowed size is 50 MB — use an external link instead.`,
    };
  }
  if (file.size > SITE_CONFIG.warnFileSizeBytes) {
    return {
      ok: true,
      warning: `${file.name} (${formatBytes(file.size)}) is large and may take a moment to upload to GitHub.`,
    };
  }
  return { ok: true };
}

export function getFileExtensionLabel(name: string, source: PostFile['source']): string {
  const dotIndex = name.lastIndexOf('.');
  if (dotIndex > 0 && dotIndex < name.length - 1) {
    const ext = name.slice(dotIndex + 1).toLowerCase();
    if (ext.length <= 6 && /^[a-z0-9]+$/.test(ext)) {
      return ext.toUpperCase();
    }
  }
  return source === 'external' ? 'URL' : 'FILE';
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
    return file.url && isSafeHttpUrl(file.url) ? file.url : '';
  }
  if (!file.path) return '';
  return `${GITHUB_RAW_BASE}/${encodeRepoPath(file.path)}`;
}

/**
 * Encodes an ArrayBuffer or File to base64 without blowing the JS call stack.
 */
export async function fileToBase64(file: Blob): Promise<string> {
  if (file.size === 0) return '';

  if (typeof FileReader !== 'undefined') {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file contents.'));
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIndex = result.indexOf(',');
        resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
      };
      reader.readAsDataURL(file);
    });
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    let chunk = '';
    for (let j = 0; j < slice.length; j += 1) {
      chunk += String.fromCharCode(slice[j]);
    }
    binary += chunk;
  }
  return btoa(binary);
}

export function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    let chunk = '';
    for (let j = 0; j < slice.length; j += 1) {
      chunk += String.fromCharCode(slice[j]);
    }
    binary += chunk;
  }
  return btoa(binary);
}

export function base64ToUtf8(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function triggerAnchorDownload(href: string, filename: string, newTab = false): void {
  const anchor = document.createElement('a');
  anchor.href = href;
  if (newTab) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  } else {
    anchor.download = filename;
  }
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/**
 * Downloads a GitHub-hosted file as a Blob so the browser saves it with its exact filename
 * and reports streaming progress. Falls back to opening the direct URL on error or for external links.
 */
export async function downloadPostFile(
  file: PostFile,
  onProgress?: (percent: number | null) => void,
): Promise<'downloaded' | 'opened'> {
  const url = getFileDownloadUrl(file);
  if (!url) {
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
