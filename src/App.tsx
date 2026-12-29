import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, FolderOpen, Lock, RefreshCw, Search, Tv } from 'lucide-react';
import { SITE_CONFIG } from './config';
import { AdminPanel } from './components/AdminPanel';
import { EmptyState } from './components/EmptyState';
import { Header } from './components/Header';
import { PostCard } from './components/PostCard';
import { PostDetailModal } from './components/PostDetailModal';
import { fetchPublicPosts, loadStoredToken } from './lib/github';
import { collectTags, filterPosts } from './lib/posts';
import { applyTheme, getInitialTheme } from './lib/theme';
import type { PostsDocument, RouteState, ThemeMode } from './types';

function parseHashRoute(): RouteState {
  const hash = window.location.hash || '#/';
  if (hash === '#/admin' || hash.startsWith('#/admin/')) {
    return { view: 'admin' };
  }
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
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(() => loadStoredToken()?.token ?? null);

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
  const tags = useMemo(() => collectTags(allPosts), [allPosts]);
  const filteredPosts = useMemo(
    () => filterPosts(allPosts, searchQuery, activeTag),
    [allPosts, searchQuery, activeTag],
  );

  const activePost = useMemo(() => {
    if (route.view !== 'post') return null;
    return allPosts.find((post) => post.id === route.postId) ?? null;
  }, [route, allPosts]);

  return (
    <div className="app-shell">
      <Header
        route={route}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onNavigateHome={() => navigate('#/')}
        onNavigateAdmin={() => navigate('#/admin')}
      />

      <main className="main-content">
        {route.view === 'admin' ? (
          <AdminPanel
            token={adminToken}
            onTokenChange={setAdminToken}
            onPostsUpdated={(updated) => setPostsDoc(updated)}
          />
        ) : (
          <>
            <div className="feed-toolbar">
              <div className="feed-heading-row">
                <h1 className="page-title">Videos &amp; downloads</h1>
                {!loading && !loadError && allPosts.length > 0 && (
                  <span className="page-count">
                    {filteredPosts.length} of {allPosts.length}
                  </span>
                )}
              </div>

              {tags.length > 0 && (
                <div className="chip-row" role="group" aria-label="Filter by tag">
                  <button
                    type="button"
                    className={`chip${activeTag === null ? ' active' : ''}`}
                    onClick={() => setActiveTag(null)}
                  >
                    All
                  </button>
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`chip${activeTag === tag ? ' active' : ''}`}
                      onClick={() => setActiveTag((current) => (current === tag ? null : tag))}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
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
                    <Tv size={16} />
                    <span>Visit YouTube channel</span>
                  </a>
                }
              />
            ) : filteredPosts.length === 0 ? (
              <EmptyState
                icon={<Search size={22} />}
                title="No matches"
                description="No videos or files match your current search or tag filter."
                action={
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveTag(null);
                    }}
                  >
                    Clear filters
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
          </>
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
              <Tv size={14} aria-hidden="true" />
              <span>YouTube</span>
            </a>
            <button
              type="button"
              className="footer-link"
              style={{ border: 0, background: 'transparent', padding: 0 }}
              onClick={() => navigate('#/admin')}
            >
              <Lock size={14} aria-hidden="true" />
              <span>Owner</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
