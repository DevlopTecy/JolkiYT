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
  formatBytes,
  getFileDownloadUrl,
  getFileExtensionLabel,
} from '../lib/files';
import type { PostFile } from '../types';
import { SubscribeModal } from './SubscribeModal';

interface FileListProps {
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

export function FileList({ files, maxVisible, onShowAll }: FileListProps) {
  const [selectedFile, setSelectedFile] = useState<PostFile | null>(null);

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

              {canOpen && (
                <button
                  type="button"
                  className="file-download-btn"
                  onClick={() => setSelectedFile(file)}
                  aria-label={`${isExternal ? 'Open' : 'Download'} ${file.name}`}
                >
                  {isExternal ? (
                    <ExternalLink size={13} aria-hidden="true" />
                  ) : (
                    <Download size={13} aria-hidden="true" />
                  )}
                  <span>{isExternal ? 'Open' : 'Download'}</span>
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
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </>
  );
}
