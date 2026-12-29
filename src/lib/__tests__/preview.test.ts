import { describe, expect, it, vi } from 'vitest';
import { fetchFilePreviewText, isPreviewableFile, parsePromptSections } from '../preview';

describe('file preview helpers', () => {
  it('enables preview only for GitHub-hosted .md and .txt files', () => {
    expect(isPreviewableFile({ name: 'prompts.md', source: 'github', path: 'files/p/prompts.md' })).toBe(true);
    expect(isPreviewableFile({ name: 'notes.TXT', source: 'github', path: 'files/p/notes.txt' })).toBe(true);
    expect(isPreviewableFile({ name: 'pack.zip', source: 'github', path: 'files/p/pack.zip' })).toBe(false);
    expect(isPreviewableFile({ name: 'ext.md', source: 'external', path: undefined })).toBe(false);
  });

  it('splits numbered Prompt headings into individually copyable blocks', () => {
    const sample = [
      '# My Game Prompts',
      '',
      'Paste one at a time.',
      '',
      '---',
      '',
      '## Prompt 1: Start',
      'Build the plain prototype.',
      '',
      '## Prompt 2: Add Lighting',
      'Add one key light and fog.',
    ].join('\n');

    const parsed = parsePromptSections(sample);
    expect(parsed.sections).toHaveLength(2);
    expect(parsed.intro).toContain('# My Game Prompts');
    expect(parsed.intro).not.toMatch(/---$/);
    expect(parsed.sections[0].heading).toBe('Prompt 1: Start');
    expect(parsed.sections[0].body).toBe('Build the plain prototype.');
    expect(parsed.sections[1].heading).toBe('Prompt 2: Add Lighting');
    expect(parsed.sections[1].body).toBe('Add one key light and fog.');
  });

  it('leaves ordinary documents without prompt headings as plain text', () => {
    const parsed = parsePromptSections('# Guide\n\n## Setup\nInstall deps.\n\n## Usage\nRun dev.');
    expect(parsed.sections).toEqual([]);
  });

  it('fetches preview text without incrementing counters and rejects non-previewable files', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('hello preview', { status: 200 }),
    );
    await expect(
      fetchFilePreviewText(
        { id: '1', name: 'notes.txt', size: 13, mime: 'text/plain', source: 'github', path: 'files/p/notes.txt' },
        mockFetch,
      ),
    ).resolves.toBe('hello preview');
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('raw.githubusercontent.com/DevlopTecy/JolkiYT/main/files/p/notes.txt'),
      expect.anything(),
    );

    await expect(
      fetchFilePreviewText(
        { id: '2', name: 'pack.zip', size: 100, mime: 'application/zip', source: 'github', path: 'files/p/pack.zip' },
        mockFetch,
      ),
    ).rejects.toThrow(/only for hosted/i);
  });
});
