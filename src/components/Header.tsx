import { Lock, Moon, Play, Search, Sun, Tv, X } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import type { RouteState, ThemeMode } from '../types';

interface HeaderProps {
  route: RouteState;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onNavigateAdmin: () => void;
}

export function Header({
  route,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onNavigateHome,
  onNavigateAdmin,
}: HeaderProps) {
  const showSearch = route.view !== 'admin';

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-link"
          onClick={onNavigateHome}
          aria-label={`${SITE_CONFIG.name} home`}
        >
          <span className="brand-mark" aria-hidden="true">
            <Play size={16} fill="currentColor" strokeWidth={0} />
          </span>
          <span>{SITE_CONFIG.name}</span>
        </button>

        {showSearch && (
          <div className="header-search">
            <Search size={16} className="header-search-icon" aria-hidden="true" />
            <label htmlFor="site-search" className="sr-only">
              Search videos and files
            </label>
            <input
              id="site-search"
              type="search"
              className="header-search-input"
              placeholder="Search videos or files"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="header-search-clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        <div className="header-actions" style={showSearch ? undefined : { marginLeft: 'auto' }}>
          <a
            href={SITE_CONFIG.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            title="YouTube channel"
            aria-label="Open JolkiYT YouTube channel"
          >
            <Tv size={18} />
          </a>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className={`icon-btn${route.view === 'admin' ? ' active' : ''}`}
            onClick={route.view === 'admin' ? onNavigateHome : onNavigateAdmin}
            title={route.view === 'admin' ? 'Back to public site' : 'Owner admin'}
            aria-label={route.view === 'admin' ? 'Back to public site' : 'Open owner admin'}
          >
            <Lock size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
