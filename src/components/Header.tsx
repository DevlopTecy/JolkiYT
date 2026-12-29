import { useEffect, useRef, useState } from 'react';
import { Moon, Search, Sun, X } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import type { ThemeMode } from '../types';
import { BrandLogo } from './BrandLogo';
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
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 12);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header-inner">
        <button
          type="button"
          className="brand-link"
          onClick={onNavigateHome}
          aria-label={`${SITE_CONFIG.name} home`}
        >
          <BrandLogo size={30} />
          <span className="brand-wordmark">{SITE_CONFIG.name}</span>
        </button>

        <div className="header-search">
          <Search size={15} className="header-search-icon" aria-hidden="true" />
          <label htmlFor="site-search" className="sr-only">
            Search videos and files
          </label>
          <input
            ref={inputRef}
            id="site-search"
            type="search"
            className="header-search-input"
            placeholder="Search videos or files"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                if (searchQuery) {
                  onSearchChange('');
                } else {
                  event.currentTarget.blur();
                }
              }
            }}
          />
          {searchQuery ? (
            <button
              type="button"
              className="header-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="search-kbd" aria-hidden="true">
              /
            </kbd>
          )}
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <a
            href={SITE_CONFIG.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-header-sub"
            aria-label="Subscribe to JolkiYT on YouTube"
          >
            <YouTubeIcon size={18} />
            <span className="btn-header-sub-label">Subscribe</span>
          </a>
        </div>
      </div>
    </header>
  );
}
