import { type ReactNode, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Pin, Play, X } from 'lucide-react';
import { formatDownloadCount, getPostTotalDownloads } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import { getExternalHostname, isSafeHttpsUrl } from '../lib/files';
import { useModalBehavior } from '../lib/modalFocus';
import { formatPostDate } from '../lib/posts';
import { getYouTubeEmbedUrl } from '../lib/youtube';
import type { VideoPost } from '../types';
import { FileList } from './FileList';
import { YouTubeIcon } from './YouTubeIcon';
import { YouTubeThumbnail } from './YouTubeThumbnail';

interface PostDetailModalProps {
  post: VideoPost;
  focusDownloads?: boolean;
  onClose: () => void;
}

function renderLinkifiedText(text: string): ReactNode[] {
  const urlRegex = /(https:\/\/[^\s<>"']+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, index) => {
    if (part.startsWith('https://')) {
      const trimmed = part.replace(/[),.;!?]+$/, '');
      const suffix = part.slice(trimmed.length);
      if (isSafeHttpsUrl(trimmed)) {
        const host = getExternalHostname(trimmed);
        return (
          <span key={`${index}-${trimmed}`}>
            <a
              href={trimmed}
              target="_blank"
              rel="noopener noreferrer"
              title={`External link: ${host}`}
            >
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

export function PostDetailModal({
  post,
  focusDownloads = false,
  onClose,
}: PostDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);
  const { getCount } = useDownloadCounts();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const downloadsRef = useRef<HTMLDivElement | null>(null);

  useModalBehavior(dialogRef, onClose, true);

  useEffect(() => {
    if (focusDownloads && downloadsRef.current) {
      const timer = setTimeout(() => {
        downloadsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [focusDownloads]);

  const totalDownloads = getPostTotalDownloads(
    post.id,
    post.files.map((file) => file.id),
    getCount,
  );

  const hasExternalLinks = post.files.some((file) => file.source === 'external');

  async function handleCopyLink() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/post/${encodeURIComponent(post.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable on restricted contexts.
    }
  }

  return (
    <div
      className="modal-backdrop detail-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="modal-panel" tabIndex={-1}>
        <div className="modal-header">
          <div className="modal-title-group">
            <h2 id="post-detail-title" className="modal-title">
              {post.title}
            </h2>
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
              aria-label={`Play ${post.title} using YouTube privacy-enhanced mode`}
            >
              <YouTubeThumbnail videoId={post.youtubeId} alt={post.title} loading="eager" />
              <span className="play-badge play-badge-lg" aria-hidden="true">
                <Play size={22} fill="currentColor" strokeWidth={0} />
              </span>
              <span className="embed-privacy-note">
                Click to load player (youtube-nocookie.com)
              </span>
            </button>
          )}
        </div>

        <div className="modal-body">
          <div className="detail-meta-bar">
            <div className="chip-row">
              <span className="card-meta tabular">{formatPostDate(post.createdAt)}</span>
              {post.pinned && (
                <span className="eyebrow-pill is-pinned">
                  <Pin size={10} aria-hidden="true" />
                  <span>Pinned</span>
                </span>
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void handleCopyLink()}
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? 'Link copied' : 'Copy link'}</span>
              </button>
              <a
                href={post.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <YouTubeIcon size={16} />
                <span>YouTube</span>
              </a>
            </div>
          </div>

          {post.description && (
            <p className="modal-description">{renderLinkifiedText(post.description)}</p>
          )}

          {post.steps && post.steps.length > 0 && (
            <section className="steps-section" aria-labelledby="detail-steps-heading">
              <h3 id="detail-steps-heading" className="downloads-heading">
                How to use
              </h3>
              <ol className="steps-list">
                {post.steps.map((step, index) => (
                  <li key={`${index}-${step.slice(0, 16)}`}>{step}</li>
                ))}
              </ol>
            </section>
          )}

          {post.files.length > 0 && (
            <section
              ref={downloadsRef}
              className={`detail-downloads${focusDownloads ? ' is-highlighted' : ''}`}
              aria-labelledby="detail-downloads-heading"
            >
              <div className="downloads-header">
                <h3 id="detail-downloads-heading" className="downloads-heading">
                  Downloads
                </h3>
                <span className="card-meta tabular">
                  {post.files.length} file{post.files.length === 1 ? '' : 's'}
                </span>
              </div>
              {hasExternalLinks && (
                <p className="downloads-safety-note">
                  <AlertTriangle size={13} aria-hidden="true" />
                  <span>External links open third-party HTTPS websites outside JolkiYT.</span>
                </p>
              )}
              <FileList postId={post.id} files={post.files} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
