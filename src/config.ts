export const SITE_CONFIG = {
  name: 'JolkiYT',
  channelUrl: 'https://www.youtube.com/@JolkiYT/videos',
  repoOwner: 'DevlopTecy',
  repoName: 'JolkiYT',
  branch: 'main',
  postsPath: 'data/posts.json',
  filesDir: 'files',
  maxFileSizeBytes: 50 * 1024 * 1024,
  warnFileSizeBytes: 25 * 1024 * 1024,
  storageWarnBytes: 500 * 1024 * 1024,
  tokenStorageKey: 'jolkiyt-github-token',
  themeStorageKey: 'jolkiyt-theme',
} as const;

export const GITHUB_API_BASE = 'https://api.github.com';
export const GITHUB_RAW_BASE = `https://raw.githubusercontent.com/${SITE_CONFIG.repoOwner}/${SITE_CONFIG.repoName}/${SITE_CONFIG.branch}`;
