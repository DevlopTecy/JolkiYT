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
import { formatDownloadCount } from '../lib/counters';
import { useDownloadCounts } from '../lib/DownloadCountsContext';
import {
  formatBytes,
  getFileDownloadUrl,
  getFileExtensionLabel,
} from '../lib/files';
import type { PostFile } from '../types';
import { SubscribeModal } from './SubscribeModal';

interface FileListProps {
  postId: string;
  files: PostFile[];
  maxVisible?: number;
  onShowAll?: () => void;
}

function FileTypeIcon({ file }: { file: PostFile }) {
  if (file.source === 'external') return <Link2 size={15} aria-hidden="true" />;
  const ext = getFileExtensionLabel(file.name, file.source).toLowerCase();
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) {
    return <FileArchive size={15} aria-hidden="true" />;
  }
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
    return <FileImage size={15} aria-hidden="true" />;
  }
  if (['json', 'js', 'ts', 'tsx', 'py', 'xml', 'yaml', 'yml', 'ini', 'cfg', 'bat', 'ps1', 'sh', 'css', 'html'].includes(ext)) {
    return <FileCode size={15} aria-hidden="true" />;
  }
  if (['pdf', 'txt', 'md', 'doc', 'docx', 'csv'].includes(ext)) {
    return <FileText size={15} aria-hidden="true" />;
  }
  return <File size={15} aria-hidden="true" />;
}

export function FileList({ postId, files, maxVisible, onShowAll }: FileListProps) {
  const [selectedFile, setSelectedFile] = useState<PostFile | null>(null);
  const { getCount } = useDownloadCounts();

  if (files.length === 0) return null;

  const visibleFiles = maxVisible ? files.slice(0, maxVisible) : files;
  const hiddenCount = maxVisible ? Math.max(0, files.length - maxVisible) : 0;

  return (
    <>
      <div className="file-list">
        {visibleFiles.map((file) => {
          const directUrl = getFileDownloadUrl(file);
          const ext = getFileExtensionLabel(file.name, file.source);
          const isExternal = file.source === 'external';
          const canOpen = !isExternal || Boolean(directUrl);
          const actionLabel = isExternal ? 'Open' : 'Download';
          const count = getCount(postId, file.id);

          return (
            <div key={file.id} className="file-row">
              <span className="file-icon-tile">
                <FileTypeIcon file={file} />
              </span>

              <div className="file-info">
                <div className="file-name-row">
                  <span className="file-name" title={file.name}>
                    {file.name}
                  </span>
                  {count !== null && (
                    <span
                      className="file-count-box tabular"
                      title={`${count} download${count === 1 ? '' : 's'}`}
                    >
                      {formatDownloadCount(count)}
                    </span>
                  )}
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

              {canOpen && (
                <button
                  type="button"
                  className="file-download-btn"
                  onClick={() => setSelectedFile(file)}
                  aria-label={
                    count !== null
                      ? `${actionLabel} ${file.name}, ${count} download${count === 1 ? '' : 's'}`
                      : `${actionLabel} ${file.name}`
                  }
                >
                  {isExternal ? (
                    <ExternalLink size={13} aria-hidden="true" />
                  ) : (
                    <Download size={13} aria-hidden="true" />
                  )}
                  <span>{actionLabel}</span>
                </button>
              )}
            </div>
          );
        })}

        {hiddenCount > 0 && onShowAll && (
          <button type="button" className="file-more-btn" onClick={onShowAll}>
            View {hiddenCount} more file{hiddenCount === 1 ? '' : 's'}
          </button>
        )}
      </div>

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
