import { useCallback, useEffect, useState } from 'react';
import {
  LogOut,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { formatBytes } from '../lib/files';
import {
  clearStoredToken,
  deleteFileFromRepo,
  fetchAdminPosts,
  GitHubApiError,
  savePostsDocument,
} from '../lib/github';
import { computeRepoFilesBytes, formatPostDate, sortPosts } from '../lib/posts';
import { getYouTubeThumbnailUrl } from '../lib/youtube';
import type { PostFile, PostsDocument, VideoPost } from '../types';
import { EmptyState } from './EmptyState';
import { PostForm } from './PostForm';
import { TokenGate } from './TokenGate';

interface AdminPanelProps {
  token: string | null;
  onTokenChange: (token: string | null) => void;
  onPostsUpdated: (document: PostsDocument) => void;
}

export function AdminPanel({ token, onTokenChange, onPostsUpdated }: AdminPanelProps) {
  const [doc, setDoc] = useState<PostsDocument | null>(null);
  const [sha, setSha] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<VideoPost | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadLatest = useCallback(
    async (activeToken: string) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchAdminPosts(activeToken);
        setDoc(result.document);
        setSha(result.sha);
        onPostsUpdated(result.document);
      } catch (err) {
        if (err instanceof GitHubApiError && (err.status === 401 || err.status === 403)) {
          clearStoredToken();
          setAuthError(err.message);
          onTokenChange(null);
          return;
        }
        setError(err instanceof Error ? err.message : 'Could not load posts from GitHub.');
      } finally {
        setLoading(false);
      }
    },
    [onPostsUpdated, onTokenChange],
  );

  useEffect(() => {
    if (token) {
      void loadLatest(token);
    }
  }, [token, loadLatest]);

  if (!token) {
    return (
      <TokenGate
        initialError={authError}
        onUnlocked={(verifiedToken) => {
          setAuthError(null);
          onTokenChange(verifiedToken);
        }}
      />
    );
  }

  const posts = doc ? sortPosts(doc.posts) : [];
  const totalFiles = posts.reduce((sum, post) => sum + post.files.length, 0);
  const totalRepoBytes = computeRepoFilesBytes(posts);
  const overStorageWarn = totalRepoBytes > SITE_CONFIG.storageWarnBytes;

  async function handleCommitPost(
    savedPost: VideoPost,
    removedGitHubFiles: PostFile[],
    isNew: boolean,
  ) {
    if (!token || !doc) {
      throw new Error('Posts are still loading. Try again in a moment.');
    }

    const nextPosts = isNew
      ? [savedPost, ...doc.posts]
      : doc.posts.map((item) => (item.id === savedPost.id ? savedPost : item));

    const nextDoc: PostsDocument = {
      version: 1,
      updatedAt: new Date().toISOString(),
      posts: nextPosts,
    };

    const nextSha = await savePostsDocument(
      token,
      nextDoc,
      sha,
      isNew ? `Add post "${savedPost.title}"` : `Update post "${savedPost.title}"`,
    );

    setDoc(nextDoc);
    setSha(nextSha);
    onPostsUpdated(nextDoc);
    setFormOpen(false);
    setEditingPost(null);

    let cleanupFailures = 0;
    for (const file of removedGitHubFiles) {
      if (file.source === 'github' && file.path) {
        try {
          await deleteFileFromRepo(token, file.path, file.sha, `Remove ${file.name}`);
        } catch {
          cleanupFailures += 1;
        }
      }
    }

    setNotice(
      cleanupFailures > 0
        ? `Post saved, but ${cleanupFailures} old file(s) could not be deleted from files/.`
        : isNew
          ? 'Post published.'
          : 'Changes saved.',
    );
  }

  async function handleTogglePin(post: VideoPost) {
    if (!token || !doc) return;
    setError(null);
    setNotice(null);
    setBusyId(post.id);

    try {
      const nextPosts = doc.posts.map((item) =>
        item.id === post.id ? { ...item, pinned: !item.pinned } : item,
      );
      const nextDoc: PostsDocument = {
        version: 1,
        updatedAt: new Date().toISOString(),
        posts: nextPosts,
      };
      const nextSha = await savePostsDocument(
        token,
        nextDoc,
        sha,
        `${post.pinned ? 'Unpin' : 'Pin'} "${post.title}"`,
      );
      setDoc(nextDoc);
      setSha(nextSha);
      onPostsUpdated(nextDoc);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update pin state.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeletePost(post: VideoPost) {
    if (!token || !doc) return;
    setError(null);
    setNotice(null);
    setBusyId(post.id);

    try {
      const nextPosts = doc.posts.filter((item) => item.id !== post.id);
      const nextDoc: PostsDocument = {
        version: 1,
        updatedAt: new Date().toISOString(),
        posts: nextPosts,
      };
      const nextSha = await savePostsDocument(
        token,
        nextDoc,
        sha,
        `Delete post "${post.title}"`,
      );
      setDoc(nextDoc);
      setSha(nextSha);
      onPostsUpdated(nextDoc);
      setConfirmDeleteId(null);

      let cleanupFailures = 0;
      for (const file of post.files) {
        if (file.source === 'github' && file.path) {
          try {
            await deleteFileFromRepo(token, file.path, file.sha, `Delete ${file.name}`);
          } catch {
            cleanupFailures += 1;
          }
        }
      }

      setNotice(
        cleanupFailures > 0
          ? `Post removed, but ${cleanupFailures} file(s) stayed in files/.`
          : 'Post deleted.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post.');
    } finally {
      setBusyId(null);
    }
  }

  function handleLock() {
    clearStoredToken();
    setDoc(null);
    setSha(null);
    setFormOpen(false);
    setEditingPost(null);
    onTokenChange(null);
  }

  return (
    <div className="admin-shell">
      <div className="admin-header-bar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <h1 className="page-title">Manage posts</h1>
          <div className="admin-stats">
            <span className="stat-pill">
              <strong>{posts.length}</strong> post{posts.length === 1 ? '' : 's'}
            </span>
            <span className="stat-pill">
              <strong>{totalFiles}</strong> file{totalFiles === 1 ? '' : 's'}
            </span>
            <span
              className="stat-pill"
              style={overStorageWarn ? { color: 'var(--warning)', borderColor: 'var(--warning)' } : undefined}
            >
              <strong>{formatBytes(totalRepoBytes)}</strong> stored
            </span>
          </div>
        </div>

        <div className="field-row" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void loadLatest(token)}
            disabled={loading}
          >
            <RefreshCw size={14} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleLock}
          >
            <LogOut size={14} />
            <span>Lock</span>
          </button>

          {!formOpen && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingPost(null);
                setNotice(null);
                setError(null);
                setFormOpen(true);
              }}
              disabled={loading || !doc}
            >
              <Plus size={15} />
              <span>New post</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {overStorageWarn && (
        <div className="alert alert-warning" role="status">
          Uploaded files exceed 500 MB. Consider hosting larger future files via external links to keep the GitHub repo healthy.
        </div>
      )}

      {formOpen && doc && (
        <PostForm
          token={token}
          editingPost={editingPost}
          onCancel={() => {
            setFormOpen(false);
            setEditingPost(null);
          }}
          onCommit={handleCommitPost}
        />
      )}

      {loading && !doc ? (
        <div className="admin-post-list">
          {[0, 1].map((item) => (
            <div key={item} className="admin-post-row">
              <div className="skeleton-block" style={{ width: 112, height: 63, borderRadius: 10 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="skeleton-block skeleton-line" style={{ width: '55%' }} />
                <div className="skeleton-block skeleton-line" style={{ width: '32%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<Plus size={22} />}
          title="No posts yet"
          description="Publish your first YouTube video and attach downloadable files below it."
          action={
            !formOpen && doc ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingPost(null);
                  setFormOpen(true);
                }}
              >
                New post
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="admin-post-list">
          {posts.map((post) => {
            const isBusy = busyId === post.id;
            const confirming = confirmDeleteId === post.id;

            return (
              <div key={post.id} className="admin-post-row">
                <img
                  src={getYouTubeThumbnailUrl(post.youtubeId, 'mqdefault')}
                  alt={post.title}
                  className="admin-post-thumb"
                />
                <div className="admin-post-info">
                  <h3 className="admin-post-title">{post.title}</h3>
                  <div className="admin-post-meta tabular">
                    <span>{formatPostDate(post.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {post.files.length} file{post.files.length === 1 ? '' : 's'}
                    </span>
                    {post.pinned && (
                      <span className="chip chip-static pinned">
                        <Pin size={10} aria-hidden="true" />
                        Pinned
                      </span>
                    )}
                  </div>
                </div>

                <div className="admin-post-actions">
                  {confirming ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => void handleDeletePost(post)}
                        disabled={isBusy}
                      >
                        {isBusy ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isBusy}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 36, height: 36 }}
                        onClick={() => void handleTogglePin(post)}
                        disabled={isBusy}
                        title={post.pinned ? 'Unpin post' : 'Pin post'}
                        aria-label={post.pinned ? `Unpin ${post.title}` : `Pin ${post.title}`}
                      >
                        {post.pinned ? <PinOff size={15} /> : <Pin size={15} />}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 36, height: 36 }}
                        onClick={() => {
                          setEditingPost(post);
                          setNotice(null);
                          setError(null);
                          setFormOpen(true);
                        }}
                        disabled={isBusy}
                        title="Edit post"
                        aria-label={`Edit ${post.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 36, height: 36 }}
                        onClick={() => setConfirmDeleteId(post.id)}
                        disabled={isBusy}
                        title="Delete post"
                        aria-label={`Delete ${post.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
