import { Moon, Search, Sun, X } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import type { ThemeMode } from '../types';
import { YouTubeIcon } from './YouTubeIcon';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onNavigateHome,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-link"
          onClick={onNavigateHome}
          aria-label={`${SITE_CONFIG.name} home`}
        >
          <YouTubeIcon size={28} variant="color" />
          <span>{SITE_CONFIG.name}</span>
        </button>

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

        <div className="header-actions">
          <a
            href={SITE_CONFIG.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            title="YouTube channel"
            aria-label="Open JolkiYT YouTube channel"
          >
            <YouTubeIcon size={20} variant="mono" />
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
        </div>
      </div>
    </header>
  );
}
