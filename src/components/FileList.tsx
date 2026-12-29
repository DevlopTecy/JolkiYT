import { useState } from 'react';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Eye,
  File,
  FileArchive,
  FileCode,
  FileImage,
  FileText,
  Link2,
} from 'lucide-react';
import { formatDownloadCount } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import {
  formatBytes,
  getExternalHostname,
  getFileDownloadUrl,
  getFileExtensionLabel,
  isArchiveOrExecutable,
  sanitizeDownloadFilename,
} from '../lib/files';
import { isPreviewableFile } from '../lib/preview';
import type { PostFile } from '../types';
import { FilePreviewModal } from './FilePreviewModal';
import { SubscribeModal } from './SubscribeModal';

interface FileListProps {
  postId: string;
  files: PostFile[];
}

function FileTypeIcon({ file }: { file: PostFile }) {
  if (file.source === 'external') return <Link2 size={16} aria-hidden="true" />;
  const ext = getFileExtensionLabel(file.name, file.source).toLowerCase();
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso'].includes(ext)) {
    return <FileArchive size={16} aria-hidden="true" />;
  }
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
    return <FileImage size={16} aria-hidden="true" />;
  }
  if (['json', 'js', 'ts', 'tsx', 'py', 'xml', 'yaml', 'yml', 'ini', 'cfg', 'bat', 'cmd', 'ps1', 'sh', 'css', 'html'].includes(ext)) {
    return <FileCode size={16} aria-hidden="true" />;
  }
  if (['pdf', 'txt', 'md', 'doc', 'docx', 'csv'].includes(ext)) {
    return <FileText size={16} aria-hidden="true" />;
  }
  return <File size={16} aria-hidden="true" />;
}

export function FileList({ postId, files }: FileListProps) {
  const [selectedFile, setSelectedFile] = useState<PostFile | null>(null);
  const [previewFile, setPreviewFile] = useState<PostFile | null>(null);
  const { getCount } = useDownloadCounts();

  if (files.length === 0) return null;

  return (
    <>
      <div className="file-list">
        {files.map((file) => {
          const directUrl = getFileDownloadUrl(file);
          const ext = getFileExtensionLabel(file.name, file.source);
          const isExternal = file.source === 'external';
          const isRisky = isArchiveOrExecutable(file);
          const canOpen = !isExternal || Boolean(directUrl);
          const canPreview = isPreviewableFile(file);
          const displayName = sanitizeDownloadFilename(file.name);
          const count = getCount(postId, file.id);
          const hostname = isExternal && file.url ? getExternalHostname(file.url) : '';

          return (
            <div key={file.id} className="file-row">
              <span className="file-icon-tile">
                <FileTypeIcon file={file} />
              </span>

              <div className="file-info">
                <div className="file-name" title={displayName}>
                  {displayName}
                </div>
                <div className="file-meta">
                  <span className="file-type-pill">{ext}</span>
                  <span>{formatBytes(file.size)}</span>
                  {count !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular">
                        {formatDownloadCount(count)} download{count === 1 ? '' : 's'}
                      </span>
                    </>
                  )}
                  {isExternal && hostname && (
                    <span className="file-flag-pill">
                      <AlertTriangle size={11} aria-hidden="true" />
                      <span>External: {hostname}</span>
                    </span>
                  )}
                  {isRisky && (
                    <span className="file-flag-pill">
                      <AlertTriangle size={11} aria-hidden="true" />
                      <span>Program / archive</span>
                    </span>
                  )}
                </div>
              </div>

              {(canPreview || canOpen) && (
                <div className="file-actions-group">
                  {canPreview && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm file-action-btn"
                      onClick={() => setPreviewFile(file)}
                      aria-label={`Preview ${displayName}`}
                    >
                      <Eye size={14} aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                  )}

                  {canOpen && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm file-action-btn"
                      onClick={() => setSelectedFile(file)}
                      aria-label={`${isExternal ? 'Open external link for' : 'Download'} ${displayName} (${ext}, ${formatBytes(file.size)})`}
                    >
                      {isExternal ? (
                        <ExternalLink size={14} aria-hidden="true" />
                      ) : (
                        <Download size={14} aria-hidden="true" />
                      )}
                      <span>{isExternal ? 'Open link' : 'Download'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onRequestDownload={(file) => {
            setPreviewFile(null);
            setSelectedFile(file);
          }}
        />
      )}

      {selectedFile && (
        <SubscribeModal
          postId={postId}
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </>
  );
}
