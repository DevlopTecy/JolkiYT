import { describe, expect, it } from 'vitest';
import {
  base64ToUtf8,
  deduplicateFilename,
  formatBytes,
  getFileDownloadUrl,
  isSafeHttpUrl,
  sanitizeFilename,
  utf8ToBase64,
  validateUploadFile,
} from '../files';

describe('file helpers', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.50 KB');
    expect(formatBytes(25 * 1024 * 1024)).toBe('25.0 MB');
    expect(formatBytes(null)).toBe('Link');
  });

  it('validates upload sizes against 25 MB warning and 50 MB hard cap', () => {
    expect(validateUploadFile({ name: 'pack.zip', size: 10 * 1024 * 1024 })).toEqual({ ok: true });

    const warn = validateUploadFile({ name: 'bundle.zip', size: 30 * 1024 * 1024 });
    expect(warn.ok).toBe(true);
    expect(warn.warning).toBeTruthy();

    const rejected = validateUploadFile({ name: 'huge.zip', size: 51 * 1024 * 1024 });
    expect(rejected.ok).toBe(false);
    expect(rejected.error).toContain('50 MB');
  });

  it('sanitizes and deduplicates filenames safely', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFilename('My Cool Preset (v1).zip')).toBe('My-Cool-Preset-v1-.zip');
    expect(sanitizeFilename('...')).toBe('file');
    expect(deduplicateFilename('config.json', ['config.json', 'config-2.json'])).toBe('config-3.json');
  });

  it('accepts only http/https URLs', () => {
    expect(isSafeHttpUrl('https://example.com/file.zip')).toBe(true);
    expect(isSafeHttpUrl('http://example.com/file.zip')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('not a url')).toBe(false);
  });

  it('round-trips UTF-8 strings with non-ASCII characters via base64', () => {
    const sample = '{"title":"JolkiYT — Setup & Presets 🚀"}';
    expect(base64ToUtf8(utf8ToBase64(sample))).toBe(sample);
  });

  it('builds safe download URLs for GitHub and external files', () => {
    expect(
      getFileDownloadUrl({
        id: '1',
        name: 'setup pack.zip',
        size: 100,
        mime: 'application/zip',
        source: 'github',
        path: 'files/post-1/setup pack.zip',
      }),
    ).toBe('https://raw.githubusercontent.com/DevlopTecy/JolkiYT/main/files/post-1/setup%20pack.zip');

    expect(
      getFileDownloadUrl({
        id: '2',
        name: 'Bad link',
        size: null,
        mime: 'text/uri-list',
        source: 'external',
        url: 'javascript:alert(1)',
      }),
    ).toBe('');
  });
});
