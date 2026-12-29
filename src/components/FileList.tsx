import { useState } from 'react';
import {
  Download,
  ExternalLink,
  File,
  FileArchive,
  FileCode,
  FileImage,
  FileText,
  Link2,
} from 'lucide-react';
import {
  downloadPostFile,
  formatBytes,
  getFileDownloadUrl,
  getFileExtensionLabel,
} from '../lib/files';
import type { PostFile } from '../types';

interface FileListProps {
  files: PostFile[];
  maxVisible?: number;
  onShowAll?: () => void;
}

function FileTypeIcon({ file }: { file: PostFile }) {
  if (file.source === 'external') return <Link2 size={16} aria-hidden="true" />;
  const ext = getFileExtensionLabel(file.name, file.source).toLowerCase();
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) {
    return <FileArchive size={16} aria-hidden="true" />;
  }
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
    return <FileImage size={16} aria-hidden="true" />;
  }
  if (['json', 'js', 'ts', 'tsx', 'py', 'xml', 'yaml', 'yml', 'ini', 'cfg', 'bat', 'ps1', 'sh', 'css', 'html'].includes(ext)) {
    return <FileCode size={16} aria-hidden="true" />;
  }
  if (['pdf', 'txt', 'md', 'doc', 'docx', 'csv'].includes(ext)) {
    return <FileText size={16} aria-hidden="true" />;
  }
  return <File size={16} aria-hidden="true" />;
}

export function FileList({ files, maxVisible, onShowAll }: FileListProps) {
  const [progressById, setProgressById] = useState<Record<string, number | null>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (files.length === 0) return null;

  const visibleFiles = maxVisible ? files.slice(0, maxVisible) : files;
  const hiddenCount = maxVisible ? Math.max(0, files.length - maxVisible) : 0;

  async function handleDownload(file: PostFile) {
    setErrorMsg(null);
    setActiveId(file.id);
    setProgressById((prev) => ({ ...prev, [file.id]: 0 }));

    try {
      await downloadPostFile(file, (percent) => {
        setProgressById((prev) => ({ ...prev, [file.id]: percent }));
      });
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Download failed.');
    } finally {
      setTimeout(() => {
        setActiveId((current) => (current === file.id ? null : current));
        setProgressById((prev) => {
          const next = { ...prev };
          delete next[file.id];
          return next;
        });
      }, 450);
    }
  }

  return (
    <div className="file-list">
      {visibleFiles.map((file) => {
        const directUrl = getFileDownloadUrl(file);
        const ext = getFileExtensionLabel(file.name, file.source);
        const isDownloading = activeId === file.id;
        const progress = progressById[file.id];

        return (
          <div key={file.id} className="file-row">
            <span className="file-icon-tile">
              <FileTypeIcon file={file} />
            </span>

            <div className="file-info">
              <div className="file-name" title={file.name}>
                {file.name}
              </div>
              <div className="file-meta">
                <span>{ext}</span>
                {file.size !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatBytes(file.size)}</span>
                  </>
                )}
              </div>
            </div>

            <div className="file-actions">
              {file.source === 'external' ? (
                directUrl ? (
                  <a
                    href={directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="file-download-btn"
                    aria-label={`Open ${file.name}`}
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    <span>Open</span>
                  </a>
                ) : null
              ) : (
                <>
                  <button
                    type="button"
                    className="file-download-btn"
                    onClick={() => handleDownload(file)}
                    disabled={isDownloading}
                    aria-label={`Download ${file.name}`}
                  >
                    <Download size={14} aria-hidden="true" />
                    <span className="tabular">
                      {isDownloading
                        ? progress !== null && progress !== undefined
                          ? `${progress}%`
                          : 'Saving'
                        : 'Download'}
                    </span>
                  </button>
                </>
              )}
            </div>

            {isDownloading && typeof progress === 'number' && (
              <div
                className="file-progress-bar"
                style={{ width: `${progress}%` }}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}

      {hiddenCount > 0 && onShowAll && (
        <button type="button" className="file-more-btn" onClick={onShowAll}>
          View {hiddenCount} more file{hiddenCount === 1 ? '' : 's'}
        </button>
      )}

      {errorMsg && (
        <div className="alert alert-error" role="alert">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
