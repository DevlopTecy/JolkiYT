import { useState } from 'react';
import { Download, Pin, Play } from 'lucide-react';
import { formatDownloadCount, getPostTotalDownloads } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import { formatPostDate } from '../lib/posts';
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../lib/youtube';
import type { VideoPost } from '../types';
import { FileList } from './FileList';

interface PostCardProps {
  post: VideoPost;
  onOpenDetail: (postId: string) => void;
}

export function PostCard({ post, onOpenDetail }: PostCardProps) {
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const { getCount } = useDownloadCounts();

  const totalDownloads = getPostTotalDownloads(
    post.id,
    post.files.map((file) => file.id),
    getCount,
  );

  const thumbnailSrc = thumbFailed
    ? getYouTubeThumbnailUrl(post.youtubeId, 'mqdefault')
    : getYouTubeThumbnailUrl(post.youtubeId, 'hqdefault');

  return (
    <article className="post-card">
      <div className="media-frame">
        {playing ? (
          <iframe
            src={getYouTubeEmbedUrl(post.youtubeId, true)}
            title={post.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            className="thumb-button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${post.title}`}
          >
            <img
              src={thumbnailSrc}
              alt={post.title}
              loading="lazy"
              onError={() => {
                if (!thumbFailed) setThumbFailed(true);
              }}
            />
            <span className="play-badge" aria-hidden="true">
              <Play size={18} fill="currentColor" strokeWidth={0} />
            </span>
          </button>
        )}
      </div>

      <div className="post-card-body">
        <div className="post-card-meta">
          <span className="tabular">{formatPostDate(post.createdAt)}</span>
          {post.pinned && (
            <span className="chip chip-static pinned">
              <Pin size={11} aria-hidden="true" />
              Pinned
            </span>
          )}
        </div>

        <div className="post-card-title-row">
          <h2 className="post-card-title">
            <button
              type="button"
              className="post-title-btn"
              onClick={() => onOpenDetail(post.id)}
            >
              {post.title}
            </button>
          </h2>
          {totalDownloads !== null && (
            <span
              className="post-download-box tabular"
              title={`${totalDownloads} download${totalDownloads === 1 ? '' : 's'}`}
              aria-label={`${totalDownloads} download${totalDownloads === 1 ? '' : 's'}`}
            >
              <Download size={12} aria-hidden="true" />
              <span>{formatDownloadCount(totalDownloads)}</span>
            </span>
          )}
        </div>

        {post.description && <p className="post-card-desc">{post.description}</p>}

        {post.files.length > 0 && (
          <div className="post-downloads-section">
            <div className="downloads-header">
              <span>Downloads</span>
              <span className="tabular">
                {post.files.length} file{post.files.length === 1 ? '' : 's'}
              </span>
            </div>
            <FileList
              postId={post.id}
              files={post.files}
              maxVisible={3}
              onShowAll={() => onOpenDetail(post.id)}
            />
          </div>
        )}
      </div>
    </article>
  );
}
