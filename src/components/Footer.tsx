import { SITE_CONFIG } from '../config';
import type { LegalPageId } from '../types';
import { BrandLogo } from './BrandLogo';
import { YouTubeIcon } from './YouTubeIcon';

interface FooterProps {
  onNavigateHome: () => void;
  onNavigateLegal: (page: LegalPageId) => void;
}

export function Footer({ onNavigateHome, onNavigateLegal }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <button type="button" className="brand-link" onClick={onNavigateHome}>
              <BrandLogo size={26} />
              <span className="brand-wordmark">{SITE_CONFIG.name}</span>
            </button>
            <p className="footer-tagline">{SITE_CONFIG.tagline}</p>
          </div>

          <a
            href={SITE_CONFIG.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
            aria-label="Open JolkiYT channel on YouTube"
          >
            <YouTubeIcon size={18} />
            <span>YouTube</span>
          </a>
        </div>

        <div className="footer-bottom">
          <p className="footer-affiliation">
            JolkiYT is an independent site, not affiliated with or endorsed by YouTube or Google.
          </p>

          <nav className="footer-legal-links" aria-label="Legal information">
            <button type="button" className="footer-link" onClick={() => onNavigateLegal('privacy')}>
              Privacy
            </button>
            <button type="button" className="footer-link" onClick={() => onNavigateLegal('terms')}>
              Terms of Use
            </button>
            <button type="button" className="footer-link" onClick={() => onNavigateLegal('disclaimer')}>
              Disclaimer
            </button>
            <button type="button" className="footer-link" onClick={() => onNavigateLegal('copyright')}>
              Copyright / Takedown
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
