import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  getFileDownloadUrl,
  getFileExtensionLabel,
  isSafeHttpUrl,
} from '../files';

describe('file helpers', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.50 KB');
    expect(formatBytes(25 * 1024 * 1024)).toBe('25.0 MB');
    expect(formatBytes(null)).toBe('Link');
  });

  it('accepts only http/https URLs', () => {
    expect(isSafeHttpUrl('https://example.com/file.zip')).toBe(true);
    expect(isSafeHttpUrl('http://example.com/file.zip')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('not a url')).toBe(false);
  });

  it('derives clean extension labels', () => {
    expect(getFileExtensionLabel('setup.zip', 'github')).toBe('ZIP');
    expect(getFileExtensionLabel('Mirror link', 'external')).toBe('URL');
    expect(getFileExtensionLabel('README', 'github')).toBe('FILE');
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
