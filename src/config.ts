export const SITE_CONFIG = {
  name: 'JolkiYT',
  tagline: 'Builds, experiments, and companion files published alongside videos.',
  channelUrl: 'https://www.youtube.com/@JolkiYT/videos',
  subscribeUrl: 'https://www.youtube.com/@JolkiYT?sub_confirmation=1',
  repoOwner: 'DevlopTecy',
  repoName: 'JolkiYT',
  branch: 'main',
  postsPath: 'data/posts.json',
  filesDir: 'files',
  themeStorageKey: 'jolkiyt-theme',
  counterApiBase: 'https://abacus.jasoncameron.dev',
  counterNamespace: 'devloptecy-jolkiyt',
  contactEmailPlaceholder: '[YOUR_CONTACT_EMAIL]',
  countryPlaceholder: '[YOUR_COUNTRY]',
  legalUpdatedDate: 'December 29, 2026',
} as const;

export const GITHUB_RAW_BASE = `https://raw.githubusercontent.com/${SITE_CONFIG.repoOwner}/${SITE_CONFIG.repoName}/${SITE_CONFIG.branch}`;
