import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, FolderOpen, RefreshCw, Search } from 'lucide-react';
import { SITE_CONFIG } from './config';
import { EmptyState } from './components/EmptyState';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LegalPage } from './components/LegalPage';
import { PostCard } from './components/PostCard';
import { PostDetailModal } from './components/PostDetailModal';
import { YouTubeIcon } from './components/YouTubeIcon';
import { DownloadCountsProvider } from './lib/DownloadCountsContext';
import { fetchPublicPosts } from './lib/github';
import { filterPosts, sortPosts } from './lib/posts';
import { applyTheme, getInitialTheme } from './lib/theme';
import type { LegalPageId, PostsDocument, RouteState, ThemeMode } from './types';

function parseHashRoute(): RouteState {
  const rawHash = window.location.hash || '#/';
  const cleanHash = rawHash.split('?')[0];

  if (cleanHash === '#/privacy') return { view: 'legal', page: 'privacy' };
  if (cleanHash === '#/terms') return { view: 'legal', page: 'terms' };
  if (cleanHash === '#/disclaimer') return { view: 'legal', page: 'disclaimer' };
  if (cleanHash === '#/copyright') return { view: 'legal', page: 'copyright' };

  const postPrefix = '#/post/';
  if (cleanHash.startsWith(postPrefix)) {
    const postId = decodeURIComponent(cleanHash.slice(postPrefix.length));
    const focusDownloads = rawHash.includes('section=downloads');
    if (postId) return { view: 'post', postId, focusDownloads };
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
      const next = parseHashRoute();
      setRoute(next);
      if (next.view === 'legal' || next.view === 'feed') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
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
      setLoadError(error instanceof Error ? error.message : 'Could not load videos right now.');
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

  const handleOpenDetail = useCallback(
    (postId: string, focusDownloads = false) => {
      const suffix = focusDownloads ? '?section=downloads' : '';
      navigate(`#/post/${encodeURIComponent(postId)}${suffix}`);
    },
    [navigate],
  );

  const handleNavigateLegal = useCallback(
    (page: LegalPageId) => {
      navigate(`#/${page}`);
    },
    [navigate],
  );

  const allPosts = useMemo(() => sortPosts(postsDoc?.posts ?? []), [postsDoc]);
  const isSearching = searchQuery.trim().length > 0;
  const heroPost = !isSearching && allPosts.length > 0 ? allPosts[0] : null;
  const libraryPosts = useMemo(() => {
    if (isSearching) return filterPosts(allPosts, searchQuery);
    return heroPost ? allPosts.slice(1) : allPosts;
  }, [allPosts, heroPost, isSearching, searchQuery]);

  const activePost = useMemo(() => {
    if (route.view !== 'post') return null;
    return allPosts.find((post) => post.id === route.postId) ?? null;
  }, [route, allPosts]);

  const gridLayout =
    libraryPosts.length === 1 ? 'single' : libraryPosts.length === 2 ? 'pair' : 'many';

  return (
    <DownloadCountsProvider posts={allPosts}>
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="grain-overlay" aria-hidden="true" />

        <Header
          searchQuery={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            if (route.view === 'legal' && value.trim()) {
              navigate('#/');
            }
          }}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onNavigateHome={() => {
            setSearchQuery('');
            navigate('#/');
          }}
        />

        <main id="main-content" className="main-content">
          {route.view === 'legal' ? (
            <LegalPage
              page={route.page}
              onBack={() => navigate('#/')}
              onNavigateLegal={handleNavigateLegal}
            />
          ) : loading ? (
            <div className="studio-loading" aria-busy="true" aria-label="Loading videos">
              <div className="skeleton-hero">
                <div className="skeleton-hero-text">
                  <div className="skeleton-block" style={{ width: '36%', height: 24, borderRadius: 999 }} />
                  <div className="skeleton-block" style={{ width: '92%', height: 48, borderRadius: 12 }} />
                  <div className="skeleton-block" style={{ width: '74%', height: 48, borderRadius: 12 }} />
                  <div className="skeleton-block" style={{ width: '80%', height: 18, borderRadius: 8 }} />
                  <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                    <div className="skeleton-block" style={{ width: 120, height: 44, borderRadius: 12 }} />
                    <div className="skeleton-block" style={{ width: 132, height: 44, borderRadius: 12 }} />
                  </div>
                </div>
                <div className="skeleton-block skeleton-hero-media" />
              </div>

              <div className="posts-grid" data-layout="many">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="skeleton-card">
                    <div className="skeleton-block skeleton-media" />
                    <div className="skeleton-body">
                      <div className="skeleton-block" style={{ width: '42%', height: 12, borderRadius: 6 }} />
                      <div className="skeleton-block" style={{ width: '88%', height: 18, borderRadius: 6 }} />
                      <div className="skeleton-block" style={{ width: '58%', height: 14, borderRadius: 6 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : loadError ? (
            <EmptyState
              icon={<AlertCircle size={22} />}
              title="Couldn’t load videos"
              description={loadError}
              action={
                <button type="button" className="btn btn-secondary" onClick={() => void loadFeed()}>
                  <RefreshCw size={15} aria-hidden="true" />
                  <span>Retry</span>
                </button>
              }
            />
          ) : allPosts.length === 0 ? (
            <EmptyState
              icon={<FolderOpen size={22} />}
              title="No videos published yet"
              description="Watch on YouTube while new videos and companion files are prepared."
              action={
                <a
                  href={SITE_CONFIG.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <YouTubeIcon size={18} />
                  <span>Visit YouTube channel</span>
                </a>
              }
            />
          ) : (
            <>
              {heroPost && (
                <HeroSection
                  post={heroPost}
                  onWatch={(id) => handleOpenDetail(id, false)}
                  onGetFiles={(id) => handleOpenDetail(id, true)}
                />
              )}

              <section className="library-section" aria-labelledby="library-heading">
                <div className="library-header">
                  <h2 id="library-heading" className="section-title">
                    {isSearching ? 'Search results' : 'All videos'}
                  </h2>
                  <span className="section-count tabular">
                    {isSearching
                      ? `${libraryPosts.length} match${libraryPosts.length === 1 ? '' : 'es'}`
                      : `${libraryPosts.length} more`}
                  </span>
                </div>

                {libraryPosts.length === 0 ? (
                  isSearching ? (
                    <EmptyState
                      icon={<Search size={22} />}
                      title="No matches found"
                      description="No videos or companion files match that search."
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
                    <div className="library-empty-strip">
                      <span>More videos and companion files will appear here as they are published.</span>
                      <a
                        href={SITE_CONFIG.channelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="library-empty-link"
                      >
                        <YouTubeIcon size={16} />
                        <span>Browse on YouTube</span>
                      </a>
                    </div>
                  )
                ) : (
                  <div className="posts-grid" data-layout={gridLayout}>
                    {libraryPosts.map((post, index) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        index={index}
                        featuredSingle={gridLayout === 'single'}
                        onOpenDetail={handleOpenDetail}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activePost && (
            <PostDetailModal
              post={activePost}
              focusDownloads={route.view === 'post' && Boolean(route.focusDownloads)}
              onClose={() => navigate('#/')}
            />
          )}
        </main>

        <Footer
          onNavigateHome={() => {
            setSearchQuery('');
            navigate('#/');
          }}
          onNavigateLegal={handleNavigateLegal}
        />
      </div>
    </DownloadCountsProvider>
  );
}
