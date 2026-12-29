import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  getExternalHostname,
  getFileDownloadUrl,
  getFileExtensionLabel,
  isArchiveOrExecutable,
  isSafeHttpsUrl,
  sanitizeDownloadFilename,
} from '../files';

describe('file safety helpers', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.50 KB');
    expect(formatBytes(25 * 1024 * 1024)).toBe('25.0 MB');
    expect(formatBytes(null)).toBe('Size unknown');
  });

  it('allows strictly https URLs only', () => {
    expect(isSafeHttpsUrl('https://example.com/file.zip')).toBe(true);
    expect(isSafeHttpsUrl('http://example.com/file.zip')).toBe(false);
    expect(isSafeHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpsUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpsUrl('not a url')).toBe(false);
  });

  it('sanitizes download filenames against traversal and illegal characters', () => {
    expect(sanitizeDownloadFilename('../../etc/passwd')).toBe('passwd');
    expect(sanitizeDownloadFilename('my:file*name?.md')).toBe('my-file-name-.md');
    expect(sanitizeDownloadFilename('...')).toBe('download');
    expect(sanitizeDownloadFilename('realistic-game-builder-SKILL.md')).toBe(
      'realistic-game-builder-SKILL.md',
    );
  });

  it('flags archives and executables for warning notices', () => {
    expect(isArchiveOrExecutable({ name: 'pack.zip', mime: 'application/zip', source: 'github' })).toBe(true);
    expect(isArchiveOrExecutable({ name: 'setup.exe', mime: 'application/octet-stream', source: 'github' })).toBe(true);
    expect(isArchiveOrExecutable({ name: 'guide.md', mime: 'text/markdown', source: 'github' })).toBe(false);
    expect(isArchiveOrExecutable({ name: 'mirror.zip', mime: 'text/uri-list', source: 'external' })).toBe(false);
  });

  it('extracts external hostnames and derives clean extension labels', () => {
    expect(getExternalHostname('https://github.com/DevlopTecy/JolkiYT')).toBe('github.com');
    expect(getExternalHostname('http://insecure.example/a')).toBe('');
    expect(getFileExtensionLabel('setup.zip', 'github')).toBe('ZIP');
    expect(getFileExtensionLabel('Mirror link', 'external')).toBe('LINK');
    expect(getFileExtensionLabel('README', 'github')).toBe('FILE');
  });

  it('builds safe https-only download URLs and blocks traversal or http', () => {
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
        url: 'http://example.com/file.zip',
      }),
    ).toBe('');

    expect(
      getFileDownloadUrl({
        id: '3',
        name: 'Traversal',
        size: 10,
        mime: 'text/plain',
        source: 'github',
        path: 'files/../secret.txt',
      }),
    ).toBe('');
  });
});
