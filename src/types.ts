export type FileSource = 'github' | 'external';

export interface PostFile {
  id: string;
  name: string;
  size: number | null;
  mime: string;
  source: FileSource;
  /** Repository-relative path when source === 'github' (e.g. files/<postId>/<name>). */
  path?: string;
  /** Git blob SHA when source === 'github'. */
  sha?: string;
  /** Safe HTTPS URL when source === 'external'. */
  url?: string;
}

export interface VideoPost {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  description: string;
  steps?: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt?: string;
  files: PostFile[];
}

export interface PostsDocument {
  version: 1;
  updatedAt: string;
  posts: VideoPost[];
}

export type ThemeMode = 'dark' | 'light';

export type LegalPageId = 'privacy' | 'terms' | 'disclaimer' | 'copyright';

export type RouteState =
  | { view: 'feed' }
  | { view: 'post'; postId: string; focusDownloads?: boolean }
  | { view: 'legal'; page: LegalPageId };
