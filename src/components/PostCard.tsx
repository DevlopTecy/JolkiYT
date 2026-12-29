import { ArrowUpRight, Download, FolderDown, Pin, Play } from 'lucide-react';
import { formatDownloadCount, getPostTotalDownloads } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import { formatPostDate } from '../lib/posts';
import type { VideoPost } from '../types';
import { YouTubeThumbnail } from './YouTubeThumbnail';

interface PostCardProps {
  post: VideoPost;
  index: number;
  featuredSingle?: boolean;
  onOpenDetail: (postId: string, focusDownloads?: boolean) => void;
}

export function PostCard({ post, index, featuredSingle = false, onOpenDetail }: PostCardProps) {
  const { getCount } = useDownloadCounts();
  const totalDownloads = getPostTotalDownloads(
    post.id,
    post.files.map((file) => file.id),
    getCount,
  );

  return (
    <article
      className={`post-card${featuredSingle ? ' is-wide' : ''}`}
      style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
    >
      <button
        type="button"
        className="card-media"
        onClick={() => onOpenDetail(post.id, false)}
        aria-label={`Watch ${post.title}`}
      >
        <YouTubeThumbnail videoId={post.youtubeId} alt={post.title} loading="lazy" />
        <span className="play-badge" aria-hidden="true">
          <Play size={17} fill="currentColor" strokeWidth={0} />
        </span>
      </button>

      <div className="card-body">
        <div className="card-meta-row">
          <span className="card-meta tabular">{formatPostDate(post.createdAt)}</span>
          <div className="card-meta-badges">
            {post.pinned && (
              <span className="eyebrow-pill is-pinned">
                <Pin size={10} aria-hidden="true" />
                <span>Pinned</span>
              </span>
            )}
            {totalDownloads !== null && (
              <span
                className="download-count-badge tabular"
                title={`${totalDownloads} download${totalDownloads === 1 ? '' : 's'}`}
                aria-label={`${totalDownloads} download${totalDownloads === 1 ? '' : 's'}`}
              >
                <Download size={11} aria-hidden="true" />
                <span>{formatDownloadCount(totalDownloads)}</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="card-title">
          <button
            type="button"
            className="card-title-btn"
            onClick={() => onOpenDetail(post.id, false)}
          >
            {post.title}
          </button>
        </h3>

        {featuredSingle && post.description && (
          <p className="card-desc-wide">{post.description}</p>
        )}

        <div className="card-footer">
          <span className="card-meta tabular">
            {post.files.length} file{post.files.length === 1 ? '' : 's'}
          </span>

          <button
            type="button"
            className="card-downloads-row"
            onClick={() => onOpenDetail(post.id, true)}
          >
            <FolderDown size={14} aria-hidden="true" />
            <span>Downloads</span>
            <ArrowUpRight size={14} className="card-downloads-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
