import { Download, FolderDown, Pin, Play } from 'lucide-react';
import { formatDownloadCount, getPostTotalDownloads } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import { formatPostDate } from '../lib/posts';
import type { VideoPost } from '../types';
import { YouTubeThumbnail } from './YouTubeThumbnail';

interface HeroSectionProps {
  post: VideoPost;
  onWatch: (postId: string) => void;
  onGetFiles: (postId: string) => void;
}

export function HeroSection({ post, onWatch, onGetFiles }: HeroSectionProps) {
  const { getCount } = useDownloadCounts();
  const totalDownloads = getPostTotalDownloads(
    post.id,
    post.files.map((file) => file.id),
    getCount,
  );

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="hero-ambient" aria-hidden="true" />
      <div className="hero-grid">
        <div className="hero-content">
          <div className="hero-eyebrow-row">
            <span className={`eyebrow-pill${post.pinned ? ' is-pinned' : ''}`}>
              {post.pinned && <Pin size={11} aria-hidden="true" />}
              <span>{post.pinned ? 'Pinned release' : 'Latest release'}</span>
            </span>
            <span className="hero-meta tabular">{formatPostDate(post.createdAt)}</span>
            {post.files.length > 0 && (
              <span className="hero-meta tabular">
                {post.files.length} file{post.files.length === 1 ? '' : 's'}
              </span>
            )}
            {totalDownloads !== null && (
              <span
                className="download-count-badge tabular"
                title={`${totalDownloads} download${totalDownloads === 1 ? '' : 's'}`}
                aria-label={`${totalDownloads} download${totalDownloads === 1 ? '' : 's'}`}
              >
                <Download size={12} aria-hidden="true" />
                <span>{formatDownloadCount(totalDownloads)}</span>
              </span>
            )}
          </div>

          <h1 id="hero-title" className="hero-title">
            {post.title}
          </h1>

          {post.description && <p className="hero-description">{post.description}</p>}

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onWatch(post.id)}
            >
              <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              <span>Watch</span>
            </button>
            {post.files.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onGetFiles(post.id)}
              >
                <FolderDown size={16} aria-hidden="true" />
                <span>Get files</span>
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          className="hero-media"
          onClick={() => onWatch(post.id)}
          aria-label={`Watch ${post.title}`}
        >
          <YouTubeThumbnail videoId={post.youtubeId} alt={post.title} loading="eager" />
          <span className="hero-media-scrim" aria-hidden="true" />
          <span className="play-badge play-badge-lg" aria-hidden="true">
            <Play size={22} fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      </div>
    </section>
  );
}
