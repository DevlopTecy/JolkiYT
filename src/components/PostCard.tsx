import { useState } from 'react';
import { Pin, Play } from 'lucide-react';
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

        <h2 className="post-card-title">
          <button
            type="button"
            className="post-title-btn"
            onClick={() => onOpenDetail(post.id)}
          >
            {post.title}
          </button>
        </h2>

        {post.description && <p className="post-card-desc">{post.description}</p>}

        {post.tags.length > 0 && (
          <div className="chip-row">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="chip chip-static">
                {tag}
              </span>
            ))}
          </div>
        )}

        {post.files.length > 0 && (
          <div className="post-downloads-section">
            <div className="downloads-header">
              <span>Downloads</span>
              <span className="tabular">
                {post.files.length} file{post.files.length === 1 ? '' : 's'}
              </span>
            </div>
            <FileList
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
