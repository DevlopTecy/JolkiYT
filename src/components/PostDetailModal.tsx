import { type ReactNode, useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Pin, Play, X } from 'lucide-react';
import { isSafeHttpUrl } from '../lib/files';
import { formatPostDate } from '../lib/posts';
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../lib/youtube';
import type { VideoPost } from '../types';
import { FileList } from './FileList';

interface PostDetailModalProps {
  post: VideoPost;
  onClose: () => void;
}

function renderLinkifiedText(text: string): ReactNode[] {
  const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, index) => {
    if (part.startsWith('http://') || part.startsWith('https://')) {
      const trimmed = part.replace(/[),.;!?]+$/, '');
      const suffix = part.slice(trimmed.length);
      if (isSafeHttpUrl(trimmed)) {
        return (
          <span key={`${index}-${trimmed}`}>
            <a href={trimmed} target="_blank" rel="noopener noreferrer">
              {trimmed}
            </a>
            {suffix}
          </span>
        );
      }
    }
    return <span key={`${index}-t`}>{part}</span>;
  });
}

export function PostDetailModal({ post, onClose }: PostDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const thumbnailSrc = thumbFailed
    ? getYouTubeThumbnailUrl(post.youtubeId, 'mqdefault')
    : getYouTubeThumbnailUrl(post.youtubeId, 'hqdefault');

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleCopyLink() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/post/${encodeURIComponent(post.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS previews.
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="post-detail-title" className="modal-title">
            {post.title}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close video details"
          >
            <X size={18} />
          </button>
        </div>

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
                onError={() => {
                  if (!thumbFailed) setThumbFailed(true);
                }}
              />
              <span className="play-badge" aria-hidden="true">
                <Play size={22} fill="currentColor" strokeWidth={0} />
              </span>
            </button>
          )}
        </div>

        <div className="modal-body">
          <div className="feed-heading-row">
            <div className="chip-row">
              <span className="page-count">{formatPostDate(post.createdAt)}</span>
              {post.pinned && (
                <span className="chip chip-static pinned">
                  <Pin size={11} aria-hidden="true" />
                  Pinned
                </span>
              )}
              {post.tags.map((tag) => (
                <span key={tag} className="chip chip-static">
                  {tag}
                </span>
              ))}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCopyLink}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy link'}</span>
              </button>
              <a
                href={post.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={14} />
                <span>YouTube</span>
              </a>
            </div>
          </div>

          {post.description && (
            <p className="modal-description">{renderLinkifiedText(post.description)}</p>
          )}

          {post.files.length > 0 && (
            <div className="post-downloads-section" style={{ marginTop: 0 }}>
              <div className="downloads-header">
                <span>Downloads</span>
                <span className="tabular">
                  {post.files.length} file{post.files.length === 1 ? '' : 's'}
                </span>
              </div>
              <FileList files={post.files} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
