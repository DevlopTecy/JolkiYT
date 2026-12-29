import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, FolderOpen, RefreshCw, Search } from 'lucide-react';
import { SITE_CONFIG } from './config';
import { EmptyState } from './components/EmptyState';
import { Header } from './components/Header';
import { PostCard } from './components/PostCard';
import { PostDetailModal } from './components/PostDetailModal';
import { YouTubeIcon } from './components/YouTubeIcon';
import { fetchPublicPosts } from './lib/github';
import { DownloadCountsProvider } from './lib/DownloadCountsContext';
import { filterPosts } from './lib/posts';
import { applyTheme, getInitialTheme } from './lib/theme';
import type { PostsDocument, RouteState, ThemeMode } from './types';

function parseHashRoute(): RouteState {
  const hash = window.location.hash || '#/';
  const postPrefix = '#/post/';
  if (hash.startsWith(postPrefix)) {
    const rawId = hash.slice(postPrefix.length).split('?')[0];
    const postId = decodeURIComponent(rawId);
    if (postId) return { view: 'post', postId };
  }
  return { view: 'feed' };
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());
  const [postsDoc, setPostsDoc] = useState<PostsDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    function handleHashChange() {
      setRoute(parseHashRoute());
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchPublicPosts();
      setPostsDoc(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load posts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const navigate = useCallback((hash: string) => {
    window.location.hash = hash;
  }, []);

  const allPosts = postsDoc?.posts ?? [];
  const filteredPosts = useMemo(
    () => filterPosts(allPosts, searchQuery),
    [allPosts, searchQuery],
  );

  const activePost = useMemo(() => {
    if (route.view !== 'post') return null;
    return allPosts.find((post) => post.id === route.postId) ?? null;
  }, [route, allPosts]);

  return (
    <DownloadCountsProvider posts={allPosts}>
      <div className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onNavigateHome={() => navigate('#/')}
      />

      <main className="main-content">
        <div className="feed-toolbar">
          <div className="feed-heading-row">
            <h1 className="page-title">Videos &amp; downloads</h1>
            {!loading && !loadError && allPosts.length > 0 && (
              <span className="page-count">
                {filteredPosts.length} of {allPosts.length}
              </span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="posts-grid" aria-busy="true" aria-label="Loading videos">
            {[0, 1, 2].map((index) => (
              <div key={index} className="skeleton-card">
                <div className="skeleton-block skeleton-media" />
                <div className="skeleton-body">
                  <div className="skeleton-block skeleton-line" style={{ width: '40%' }} />
                  <div className="skeleton-block skeleton-line" style={{ width: '85%', height: 18 }} />
                  <div className="skeleton-block skeleton-line" style={{ width: '65%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <EmptyState
            icon={<AlertCircle size={22} />}
            title="Couldn’t load videos"
            description={loadError}
            action={
              <button type="button" className="btn btn-secondary" onClick={() => void loadFeed()}>
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            }
          />
        ) : allPosts.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={22} />}
            title="No videos posted yet"
            description="Watch on YouTube in the meantime, or check back soon for downloads."
            action={
              <a
                href={SITE_CONFIG.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <YouTubeIcon size={18} variant="inverse" />
                <span>Visit YouTube channel</span>
              </a>
            }
          />
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            icon={<Search size={22} />}
            title="No matches"
            description="No videos or files match your current search."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSearchQuery('')}
              >
                Clear search
              </button>
            }
          />
        ) : (
          <div className="posts-grid">
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onOpenDetail={(postId) => navigate(`#/post/${encodeURIComponent(postId)}`)}
              />
            ))}
          </div>
        )}

        {activePost && (
          <PostDetailModal post={activePost} onClose={() => navigate('#/')} />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>{SITE_CONFIG.name}</span>
          <div className="footer-links">
            <a
              href={SITE_CONFIG.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              <YouTubeIcon size={16} variant="color" />
              <span>YouTube</span>
            </a>
          </div>
        </div>
      </footer>
      </div>
    </DownloadCountsProvider>
  );
}
