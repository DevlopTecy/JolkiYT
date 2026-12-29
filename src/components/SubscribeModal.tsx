import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Download, ExternalLink, X } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { formatDownloadCount } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import {
  downloadPostFile,
  formatBytes,
  getFileDownloadUrl,
  getFileExtensionLabel,
} from '../lib/files';
import type { PostFile } from '../types';
import { YouTubeIcon } from './YouTubeIcon';

interface SubscribeModalProps {
  postId: string;
  file: PostFile;
  onClose: () => void;
}

export function SubscribeModal({ postId, file, onClose }: SubscribeModalProps) {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { getCount, recordDownload } = useDownloadCounts();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const directUrl = getFileDownloadUrl(file);
  const ext = getFileExtensionLabel(file.name, file.source);
  const count = getCount(postId, file.id);
  const metaParts = [ext];
  if (file.size !== null) metaParts.push(formatBytes(file.size));
  if (count !== null) {
    metaParts.push(`${formatDownloadCount(count)} download${count === 1 ? '' : 's'}`);
  }
  const metaLabel = metaParts.join(' · ');

  async function handleDownload() {
    setErrorMsg(null);
    setDownloading(true);
    setProgress(0);
    void recordDownload(postId, file.id);
    try {
      await downloadPostFile(file, (pct) => {
        setProgress(pct);
      });
      setCompleted(true);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Download failed.');
    } finally {
      setDownloading(false);
    }
  }

  return createPortal(
    <div
      className="modal-backdrop subscribe-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="subscribe-modal">
        <button
          type="button"
          className="icon-btn subscribe-close"
          onClick={onClose}
          aria-label="Close download dialog"
        >
          <X size={16} />
        </button>

        <div className="subscribe-icon-wrap" aria-hidden="true">
          <YouTubeIcon size={34} variant="color" />
        </div>

        <div className="subscribe-header">
          <h2 id="subscribe-modal-title" className="subscribe-title">
            Subscribe to {SITE_CONFIG.name}
          </h2>
          <p className="subscribe-subtitle" title={file.name}>
            {file.name}
          </p>
          <span className="subscribe-meta tabular">{metaLabel}</span>
        </div>

        <div className="subscribe-actions">
          <a
            href={SITE_CONFIG.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-subscribe"
          >
            <YouTubeIcon size={18} variant="inverse-red" />
            <span>Subscribe</span>
          </a>

          {file.source === 'external' && directUrl ? (
            <a
              href={directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-download-gray"
              onClick={() => {
                setCompleted(true);
                void recordDownload(postId, file.id);
              }}
            >
              {completed ? <Check size={16} aria-hidden="true" /> : <ExternalLink size={16} aria-hidden="true" />}
              <span>{completed ? 'Link opened' : 'Download file'}</span>
            </a>
          ) : (
            <button
              type="button"
              className="btn-download-gray"
              onClick={() => void handleDownload()}
              disabled={downloading}
            >
              <span className="btn-download-content">
                {completed && !downloading ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Download size={16} aria-hidden="true" />
                )}
                <span className="tabular">
                  {downloading
                    ? progress !== null
                      ? `Downloading ${progress}%`
                      : 'Downloading...'
                    : completed
                      ? 'Download again'
                      : 'Download file'}
                </span>
              </span>
              {downloading && typeof progress === 'number' && (
                <span
                  className="btn-download-progress"
                  style={{ width: `${progress}%` }}
                  aria-hidden="true"
                />
              )}
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="alert alert-error" role="alert" style={{ width: '100%' }}>
            {errorMsg}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
