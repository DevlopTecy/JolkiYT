import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, Download, ExternalLink, X } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { formatDownloadCount } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import {
  downloadPostFile,
  formatBytes,
  getExternalHostname,
  getFileDownloadUrl,
  getFileExtensionLabel,
  isArchiveOrExecutable,
  sanitizeDownloadFilename,
} from '../lib/files';
import { useModalBehavior } from '../lib/modalFocus';
import type { PostFile } from '../types';
import { BrandLogo } from './BrandLogo';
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
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useModalBehavior(dialogRef, onClose, true);

  const directUrl = getFileDownloadUrl(file);
  const displayName = sanitizeDownloadFilename(file.name);
  const ext = getFileExtensionLabel(file.name, file.source);
  const isExternal = file.source === 'external';
  const isRisky = isArchiveOrExecutable(file);
  const hostname = isExternal && file.url ? getExternalHostname(file.url) : '';
  const count = getCount(postId, file.id);

  const metaParts = [ext, formatBytes(file.size)];
  if (count !== null) {
    metaParts.push(`${formatDownloadCount(count)} download${count === 1 ? '' : 's'}`);
  }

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
      <div ref={dialogRef} className="subscribe-modal" tabIndex={-1}>
        <button
          type="button"
          className="icon-btn subscribe-close"
          onClick={onClose}
          aria-label="Close download dialog"
        >
          <X size={16} />
        </button>

        <div className="subscribe-brand-mark">
          <BrandLogo size={44} />
        </div>

        <div className="subscribe-header">
          <h2 id="subscribe-modal-title" className="subscribe-title">
            Ready to download
          </h2>
          <p className="subscribe-subtitle" title={displayName}>
            {displayName}
          </p>
          <span className="subscribe-meta tabular">{metaParts.join(' · ')}</span>
        </div>

        {(isExternal || isRisky) && (
          <div className="alert alert-warning" role="note">
            <AlertTriangle size={15} className="alert-icon" aria-hidden="true" />
            <span>
              {isExternal
                ? `This link opens an external website (${hostname || 'third-party host'}). Check the source before downloading.`
                : 'This file is a program or archive. Scan it with antivirus software before opening or running it.'}
            </span>
          </div>
        )}

        <div className="subscribe-actions">
          {isExternal && directUrl ? (
            <a
              href={directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-download-primary"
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
              className={`btn-download-primary${completed && !downloading ? ' is-done' : ''}`}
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
                      ? 'Downloaded — save again'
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

          <a
            href={SITE_CONFIG.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-subscribe-optional"
          >
            <YouTubeIcon size={18} />
            <span>Subscribe (optional)</span>
          </a>
        </div>

        <p className="subscribe-note">
          Subscribing is completely optional and is never required to download files.
        </p>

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
