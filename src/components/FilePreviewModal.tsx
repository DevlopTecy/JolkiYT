import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Check, Copy, Download, RefreshCw, X } from 'lucide-react';
import {
  formatBytes,
  getFileExtensionLabel,
  sanitizeDownloadFilename,
} from '../lib/files';
import { useModalBehavior } from '../lib/modalFocus';
import { fetchFilePreviewText, parsePromptSections } from '../lib/preview';
import type { PostFile } from '../types';

interface FilePreviewModalProps {
  file: PostFile;
  onClose: () => void;
  onRequestDownload: (file: PostFile) => void;
}

export function FilePreviewModal({
  file,
  onClose,
  onRequestDownload,
}: FilePreviewModalProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useModalBehavior(dialogRef, onClose, true);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const text = await fetchFilePreviewText(file);
      setContent(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load preview.');
    } finally {
      setLoading(false);
    }
  }, [file]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const displayName = sanitizeDownloadFilename(file.name);
  const ext = getFileExtensionLabel(file.name, file.source);
  const parsed = useMemo(() => parsePromptSections(content), [content]);
  const hasPrompts = parsed.sections.length >= 2;

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  }

  return createPortal(
    <div
      className="modal-backdrop preview-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="file-preview-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="modal-panel preview-panel" tabIndex={-1}>
        <div className="modal-header preview-header">
          <div className="preview-title-block">
            <h2 id="file-preview-title" className="modal-title" title={displayName}>
              {displayName}
            </h2>
            <div className="file-meta">
              <span className="file-type-pill">{ext}</span>
              <span>{formatBytes(file.size)}</span>
              {hasPrompts && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular">{parsed.sections.length} prompts</span>
                </>
              )}
            </div>
          </div>

          <div className="preview-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void copyText(content, 'all')}
              disabled={loading || Boolean(error) || !content}
            >
              {copiedKey === 'all' ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
              <span>{copiedKey === 'all' ? 'Copied' : 'Copy all'}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onRequestDownload(file)}
            >
              <Download size={14} aria-hidden="true" />
              <span>Download</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close file preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="preview-body">
          {loading ? (
            <div className="preview-loading" aria-busy="true" aria-label="Loading file preview">
              <div className="skeleton-block" style={{ width: '48%', height: 20, borderRadius: 8 }} />
              <div className="skeleton-block" style={{ width: '100%', height: 14, borderRadius: 6 }} />
              <div className="skeleton-block" style={{ width: '92%', height: 14, borderRadius: 6 }} />
              <div className="skeleton-block" style={{ width: '84%', height: 14, borderRadius: 6 }} />
              <div className="skeleton-block" style={{ width: '96%', height: 96, borderRadius: 12, marginTop: 8 }} />
            </div>
          ) : error ? (
            <div className="preview-error-state" role="alert">
              <AlertCircle size={22} aria-hidden="true" />
              <p>{error}</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void loadContent()}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : !content.trim() ? (
            <p className="preview-empty">This file is empty.</p>
          ) : hasPrompts ? (
            <div className="prompt-blocks">
              {parsed.intro && (
                <pre className="preview-plain preview-intro">{parsed.intro}</pre>
              )}

              {parsed.sections.map((section) => {
                const isCopied = copiedKey === section.id;
                const copyPayload = section.body
                  ? `${section.heading}\n\n${section.body}`
                  : section.heading;

                return (
                  <section key={section.id} className="prompt-block" aria-label={section.heading}>
                    <div className="prompt-block-header">
                      <h3 className="prompt-block-title">{section.heading}</h3>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm prompt-copy-btn"
                        onClick={() => void copyText(copyPayload, section.id)}
                        aria-label={`Copy ${section.heading}`}
                      >
                        {isCopied ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <Copy size={13} aria-hidden="true" />
                        )}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre className="prompt-block-body">{section.body}</pre>
                  </section>
                );
              })}
            </div>
          ) : (
            <pre className="preview-plain">{content}</pre>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
