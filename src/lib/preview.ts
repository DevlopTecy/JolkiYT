import type { PostFile } from '../types';
import { getFileDownloadUrl, isSafeHttpsUrl } from './files';

const PREVIEWABLE_EXTENSIONS = new Set(['md', 'txt']);
const PROMPT_HEADING_RE = /^(#{1,3})\s+((?:Prompt|Level)\s+\d+\b.*)$/i;

export function isPreviewableFile(file: Pick<PostFile, 'name' | 'source' | 'path'>): boolean {
  if (file.source !== 'github' || !file.path) return false;
  const dotIndex = file.name.lastIndexOf('.');
  if (dotIndex <= 0 || dotIndex >= file.name.length - 1) return false;
  const ext = file.name.slice(dotIndex + 1).toLowerCase();
  return PREVIEWABLE_EXTENSIONS.has(ext);
}

export interface PromptSection {
  id: string;
  heading: string;
  body: string;
}

export interface ParsedPreview {
  intro: string;
  sections: PromptSection[];
}

/**
 * Splits markdown/text files containing multiple numbered Prompt or Level headings
 * (e.g. "## Prompt 1: ...") into individually copyable blocks.
 * Returns sections: [] when fewer than 2 prompt headings exist so normal docs render verbatim.
 */
export function parsePromptSections(rawText: string): ParsedPreview {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  const introLines: string[] = [];
  const rawSections: { heading: string; lines: string[] }[] = [];
  let current: { heading: string; lines: string[] } | null = null;

  for (const line of lines) {
    const match = PROMPT_HEADING_RE.exec(line.trim());
    if (match) {
      if (current) rawSections.push(current);
      current = { heading: match[2].trim(), lines: [] };
      continue;
    }

    if (current) {
      current.lines.push(line);
    } else {
      introLines.push(line);
    }
  }

  if (current) rawSections.push(current);

  if (rawSections.length < 2) {
    return { intro: '', sections: [] };
  }

  const intro = introLines.join('\n').replace(/(\n\s*---\s*)+\s*$/g, '').trim();
  const sections: PromptSection[] = rawSections.map((sec, idx) => ({
    id: `prompt-${idx + 1}`,
    heading: sec.heading,
    body: sec.lines.join('\n').trim(),
  }));

  return { intro, sections };
}

/**
 * Fetches plain text for previewing a GitHub-hosted .md or .txt file.
 * Deliberately does NOT touch the download counter API.
 */
export async function fetchFilePreviewText(
  file: PostFile,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  if (!isPreviewableFile(file)) {
    throw new Error('Preview is available only for hosted .md and .txt files.');
  }
  const url = getFileDownloadUrl(file);
  if (!url || !isSafeHttpsUrl(url)) {
    throw new Error('File preview URL is invalid.');
  }

  const response = await fetchImpl(url, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Could not load file preview (HTTP ${response.status}).`);
  }
  return response.text();
}
