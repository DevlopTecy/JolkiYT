import { type DragEvent, type FormEvent, useRef, useState } from 'react';
import {
  File as FileIcon,
  Link2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config';
import {
  deduplicateFilename,
  formatBytes,
  isSafeHttpUrl,
  validateUploadFile,
} from '../lib/files';
import { uploadFileToRepo } from '../lib/github';
import { generateFileId, generatePostId, parseTagsInput } from '../lib/posts';
import {
  extractYouTubeId,
  fetchYouTubeTitle,
  getCanonicalYouTubeUrl,
  getYouTubeThumbnailUrl,
} from '../lib/youtube';
import type { PostFile, VideoPost } from '../types';

interface PendingUpload {
  id: string;
  file: File;
  safeName: string;
  warning?: string;
  uploaded?: { path: string; sha: string };
}

interface PostFormProps {
  token: string;
  editingPost: VideoPost | null;
  onCancel: () => void;
  onCommit: (post: VideoPost, removedGitHubFiles: PostFile[], isNew: boolean) => Promise<void>;
}

function guessLinkName(urlString: string): string {
  try {
    const parsed = new URL(urlString);
    const tail = parsed.pathname.split('/').filter(Boolean).pop();
    if (tail) return decodeURIComponent(tail).slice(0, 80);
    return parsed.hostname;
  } catch {
    return 'Download link';
  }
}

export function PostForm({ token, editingPost, onCancel, onCommit }: PostFormProps) {
  const [postId] = useState<string>(() => editingPost?.id ?? generatePostId('video'));
  const [youtubeInput, setYoutubeInput] = useState(editingPost?.youtubeUrl ?? '');
  const [title, setTitle] = useState(editingPost?.title ?? '');
  const [description, setDescription] = useState(editingPost?.description ?? '');
  const [tagsInput, setTagsInput] = useState(editingPost?.tags.join(', ') ?? '');
  const [pinned, setPinned] = useState(editingPost?.pinned ?? false);

  const [existingFiles, setExistingFiles] = useState<PostFile[]>(editingPost?.files ?? []);
  const [removedFiles, setRemovedFiles] = useState<PostFile[]>([]);
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);

  const [extName, setExtName] = useState('');
  const [extUrl, setExtUrl] = useState('');
  const [showExtForm, setShowExtForm] = useState(false);

  const [dragging, setDragging] = useState(false);
  const [fetchingTitle, setFetchingTitle] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progressLabel, setProgressLabel] = useState('');
  const [progressPct, setProgressPct] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [infoNote, setInfoNote] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedYouTubeId = extractYouTubeId(youtubeInput);
  const parsedTags = parseTagsInput(tagsInput);

  function addLocalFiles(fileList: FileList | File[]) {
    setError(null);
    const existingNames = [
      ...existingFiles.filter((f) => f.source === 'github').map((f) => f.path?.split('/').pop() ?? f.name),
      ...pendingUploads.map((p) => p.safeName),
    ];

    const rejected: string[] = [];
    const added: PendingUpload[] = [];

    for (const file of Array.from(fileList)) {
      const check = validateUploadFile(file);
      if (!check.ok) {
        rejected.push(check.error ?? `Rejected ${file.name}.`);
        continue;
      }
      const safeName = deduplicateFilename(file.name, existingNames);
      existingNames.push(safeName);
      added.push({
        id: generateFileId(),
        file,
        safeName,
        warning: check.warning,
      });
    }

    if (added.length > 0) {
      setPendingUploads((prev) => [...prev, ...added]);
    }
    if (rejected.length > 0) {
      setError(rejected.join(' '));
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length > 0) {
      addLocalFiles(event.dataTransfer.files);
    }
  }

  async function handleFetchTitle() {
    if (!parsedYouTubeId) {
      setError('Paste a valid YouTube link first.');
      return;
    }
    setError(null);
    setInfoNote(null);
    setFetchingTitle(true);
    try {
      const fetched = await fetchYouTubeTitle(parsedYouTubeId);
      if (fetched) {
        setTitle(fetched);
      } else {
        setInfoNote('Could not auto-fetch title. Enter it manually below.');
      }
    } finally {
      setFetchingTitle(false);
    }
  }

  function handleAddExternalLink() {
    const trimmedUrl = extUrl.trim();
    if (!isSafeHttpUrl(trimmedUrl)) {
      setError('Enter a valid http:// or https:// download URL.');
      return;
    }
    setError(null);
    const label = extName.trim() || guessLinkName(trimmedUrl);
    setExistingFiles((prev) => [
      ...prev,
      {
        id: generateFileId(),
        name: label,
        size: null,
        mime: 'text/uri-list',
        source: 'external',
        url: trimmedUrl,
      },
    ]);
    setExtName('');
    setExtUrl('');
    setShowExtForm(false);
  }

  function handleRemoveExisting(file: PostFile) {
    setExistingFiles((prev) => prev.filter((item) => item.id !== file.id));
    if (file.source === 'github') {
      setRemovedFiles((prev) => [...prev, file]);
    }
  }

  function handleRemovePending(uploadId: string) {
    setPendingUploads((prev) => prev.filter((item) => item.id !== uploadId));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setInfoNote(null);

    if (!parsedYouTubeId) {
      setError('Paste a valid YouTube video URL or 11-character ID.');
      return;
    }
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Enter a video title.');
      return;
    }

    setSaving(true);
    setProgressPct(0);

    try {
      const finalPostId = editingPost?.id ?? postId;
      const toUpload = pendingUploads.filter((u) => !u.uploaded);
      const totalSteps = toUpload.length + 1;
      let completedSteps = 0;

      const uploadedResults = new Map<string, { path: string; sha: string }>();
      for (const item of pendingUploads) {
        if (item.uploaded) {
          uploadedResults.set(item.id, item.uploaded);
        }
      }

      for (const item of toUpload) {
        const repoPath = `${SITE_CONFIG.filesDir}/${finalPostId}/${item.safeName}`;
        setProgressLabel(`Uploading ${item.file.name} (${completedSteps + 1}/${toUpload.length})`);
        const result = await uploadFileToRepo(
          token,
          repoPath,
          item.file,
          `Upload ${item.safeName} for "${cleanTitle}"`,
          {
            onProgress: (filePct) => {
              const overall = Math.round(((completedSteps + filePct / 100) / totalSteps) * 100);
              setProgressPct(overall);
            },
          },
        );
        uploadedResults.set(item.id, result);
        setPendingUploads((prev) =>
          prev.map((entry) => (entry.id === item.id ? { ...entry, uploaded: result } : entry)),
        );
        completedSteps += 1;
      }

      const newPostFiles: PostFile[] = pendingUploads.map((item) => {
        const uploaded = uploadedResults.get(item.id);
        if (!uploaded) {
          throw new Error(`Upload did not complete for ${item.file.name}.`);
        }
        return {
          id: item.id,
          name: item.file.name,
          size: item.file.size,
          mime: item.file.type || 'application/octet-stream',
          source: 'github',
          path: uploaded.path,
          sha: uploaded.sha,
        };
      });

      const nowIso = new Date().toISOString();
      const postPayload: VideoPost = {
        id: finalPostId,
        title: cleanTitle,
        youtubeUrl: getCanonicalYouTubeUrl(parsedYouTubeId),
        youtubeId: parsedYouTubeId,
        description: description.trim(),
        tags: parsedTags,
        pinned,
        createdAt: editingPost?.createdAt ?? nowIso,
        updatedAt: nowIso,
        files: [...existingFiles, ...newPostFiles],
      };

      setProgressLabel('Saving to GitHub...');
      setProgressPct(95);
      await onCommit(postPayload, removedFiles, !editingPost);
      setProgressPct(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save post.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" aria-labelledby="post-form-title">
      <div className="admin-header-bar" style={{ marginBottom: 'var(--space-5)' }}>
        <h2 id="post-form-title" className="page-title">
          {editingPost ? 'Edit post' : 'New post'}
        </h2>
        <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close form" disabled={saving}>
          <X size={18} />
        </button>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="yt-url-input" className="field-label">
            YouTube link
          </label>
          <div className="field-row">
            <input
              id="yt-url-input"
              type="text"
              className="input"
              placeholder="https://youtu.be/... or https://www.youtube.com/watch?v=..."
              value={youtubeInput}
              onChange={(event) => setYoutubeInput(event.target.value)}
              disabled={saving}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleFetchTitle}
              disabled={saving || fetchingTitle || !parsedYouTubeId}
            >
              {fetchingTitle ? 'Fetching...' : 'Fetch title'}
            </button>
          </div>
          {youtubeInput.trim() && !parsedYouTubeId && (
            <span className="field-hint" style={{ color: 'var(--danger)' }}>
              Enter a valid YouTube URL or 11-character video ID.
            </span>
          )}
        </div>

        {parsedYouTubeId && (
          <div className="admin-preview-row">
            <img
              src={getYouTubeThumbnailUrl(parsedYouTubeId, 'hqdefault')}
              alt="Video thumbnail preview"
              className="admin-preview-thumb"
            />
            <div style={{ minWidth: 0 }}>
              <div className="field-label">Video ID: {parsedYouTubeId}</div>
              <div className="field-hint">{getCanonicalYouTubeUrl(parsedYouTubeId)}</div>
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="post-title-input" className="field-label">
            Title
          </label>
          <input
            id="post-title-input"
            type="text"
            className="input"
            placeholder="Video title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="post-desc-input" className="field-label">
            Notes
          </label>
          <textarea
            id="post-desc-input"
            className="textarea"
            placeholder="Optional summary, instructions, or links"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="post-tags-input" className="field-label">
            Tags
          </label>
          <input
            id="post-tags-input"
            type="text"
            className="input"
            placeholder="Presets, Configs, Tools (comma-separated)"
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
            disabled={saving}
          />
          {parsedTags.length > 0 && (
            <div className="chip-row" style={{ marginTop: 4 }}>
              {parsedTags.map((tag) => (
                <span key={tag} className="chip chip-static">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(event) => setPinned(event.target.checked)}
            disabled={saving}
          />
          <span>Pin to top of feed</span>
        </label>

        {/* Files attachment section */}
        <div className="field">
          <div className="feed-heading-row">
            <span className="field-label">Downloads (50 MB max per file)</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowExtForm((v) => !v)}
              disabled={saving}
            >
              <Link2 size={14} />
              <span>Add link</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) {
                addLocalFiles(event.target.files);
                event.target.value = '';
              }
            }}
          />

          <div
            className={`dropzone${dragging ? ' dragging' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Upload files"
            onClick={() => {
              if (!saving) fileInputRef.current?.click();
            }}
            onKeyDown={(event) => {
              if (!saving && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <Upload size={20} aria-hidden="true" />
            <span style={{ fontWeight: 500 }}>Drop files here or click to browse</span>
            <span className="field-hint">Stored directly in GitHub repo under files/</span>
          </div>

          {showExtForm && (
            <div className="card" style={{ padding: 'var(--space-4)', boxShadow: 'none' }}>
              <div className="form-grid" style={{ gap: 'var(--space-3)' }}>
                <input
                  type="text"
                  className="input"
                  placeholder="Display name (optional)"
                  value={extName}
                  onChange={(event) => setExtName(event.target.value)}
                />
                <input
                  type="url"
                  className="input"
                  placeholder="https://..."
                  value={extUrl}
                  onChange={(event) => setExtUrl(event.target.value)}
                />
                <div className="field-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleAddExternalLink}
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setShowExtForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {(existingFiles.length > 0 || pendingUploads.length > 0) && (
            <div className="file-list" style={{ marginTop: 'var(--space-2)' }}>
              {existingFiles.map((file) => (
                <div key={file.id} className="file-row">
                  <span className="file-icon-tile">
                    {file.source === 'external' ? <Link2 size={16} /> : <FileIcon size={16} />}
                  </span>
                  <div className="file-info">
                    <div className="file-name">{file.name}</div>
                    <div className="file-meta">
                      <span>{file.source === 'external' ? 'External link' : 'Saved on GitHub'}</span>
                      {file.size !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatBytes(file.size)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 34, height: 34 }}
                    onClick={() => handleRemoveExisting(file)}
                    disabled={saving}
                    aria-label={`Remove ${file.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              {pendingUploads.map((item) => (
                <div key={item.id} className="file-row">
                  <span className="file-icon-tile">
                    <Upload size={16} />
                  </span>
                  <div className="file-info">
                    <div className="file-name">{item.file.name}</div>
                    <div className="file-meta">
                      <span>{item.uploaded ? 'Uploaded' : 'Ready to upload'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBytes(item.file.size)}</span>
                      {item.warning && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: 'var(--warning)' }}>Large file</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 34, height: 34 }}
                    onClick={() => handleRemovePending(item.id)}
                    disabled={saving}
                    aria-label={`Remove ${item.file.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {infoNote && (
          <div className="alert alert-warning" role="status">
            {infoNote}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {saving && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div className="field-hint tabular">{progressLabel || 'Saving...'}</div>
            <div className="progress-track" aria-label="Upload progress">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        <div className="field-row" style={{ justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingPost ? 'Save changes' : 'Publish post'}
          </button>
        </div>
      </form>
    </section>
  );
}
