import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import type { LegalPageId } from '../types';

interface LegalPageProps {
  page: LegalPageId;
  onBack: () => void;
  onNavigateLegal: (page: LegalPageId) => void;
}

const PAGE_TITLES: Record<LegalPageId, string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  disclaimer: 'Disclaimer',
  copyright: 'Copyright / Takedown',
};

export function LegalPage({ page, onBack, onNavigateLegal }: LegalPageProps) {
  const email = SITE_CONFIG.contactEmailPlaceholder;
  const country = SITE_CONFIG.countryPlaceholder;

  return (
    <article className="legal-page">
      <button type="button" className="btn btn-secondary btn-sm legal-back" onClick={onBack}>
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Back to videos</span>
      </button>

      <header className="legal-header">
        <h1 className="legal-title">{PAGE_TITLES[page]}</h1>
        <p className="legal-updated">Last updated: {SITE_CONFIG.legalUpdatedDate}</p>
      </header>

      <div className="legal-content">
        {page === 'privacy' && (
          <>
            <p>
              JolkiYT is a static website hosted on GitHub Pages. It does not offer user accounts,
              forms, advertising, or analytics scripts, and it does not set its own cookies.
              However, your browser connects to several third-party services when you use the site.
              This page describes every external request and browser storage entry found in the site
              code.
            </p>

            <h2>Third-party requests</h2>
            <ul>
              <li>
                <strong>GitHub Pages (<code>devloptecy.github.io</code>):</strong> Delivers the
                site HTML, CSS, JavaScript, self-hosted fonts, and a fallback copy of{' '}
                <code>data/posts.json</code>. GitHub receives your IP address and standard browser
                headers as part of normal web hosting.
              </li>
              <li>
                <strong>GitHub Raw Content (<code>raw.githubusercontent.com</code>):</strong>{' '}
                Loaded automatically on visit to fetch the post catalog (<code>data/posts.json</code>),
                when you click <strong>Preview</strong> on a <code>.md</code> or <code>.txt</code>{' '}
                file, and when you choose to download a hosted file from <code>files/</code>.
                Previewing a file does <em>not</em> increment the download counter.
              </li>
              <li>
                <strong>YouTube Thumbnails (<code>i.ytimg.com</code>):</strong> Loaded automatically
                when the video grid renders so thumbnail images appear. Google / YouTube receives
                your IP address and standard browser request headers when thumbnails load.
              </li>
              <li>
                <strong>YouTube Embedded Player (<code>www.youtube-nocookie.com</code>):</strong>{' '}
                Loaded <em>only after you click Play</em>. Embeds use YouTube’s privacy-enhanced
                domain, though Google / YouTube may still receive request data or store playback
                preferences once you start a video.
              </li>
              <li>
                <strong>Abacus Download Counter API (<code>abacus.jasoncameron.dev</code>):</strong>{' '}
                Called on page load (<code>GET /get/devloptecy-jolkiyt/...</code>) to display file
                download counts, and incremented (<code>GET /hit/devloptecy-jolkiyt/...</code>) when
                you click <strong>Download file</strong>. Abacus receives your IP address and the
                file counter key; no name, email, or account identifier is sent.
              </li>
              <li>
                <strong>Fonts:</strong> Bricolage Grotesque and Inter are self-hosted directly with
                this site. No requests are made to Google Fonts.
              </li>
            </ul>

            <h2>Browser storage</h2>
            <ul>
              <li>
                <code>localStorage</code> key <code>jolkiyt-theme</code> stores only your selected
                color theme (<code>dark</code> or <code>light</code>) on your device. It is not
                transmitted to any server.
              </li>
              <li>
                No tracking cookies, advertising identifiers, <code>sessionStorage</code>, or{' '}
                <code>IndexedDB</code> databases are used by this site.
              </li>
            </ul>

            <h2>External links</h2>
            <p>
              Links to YouTube (<code>www.youtube.com</code>) or other third-party sites open in a
              new tab with <code>rel=&quot;noopener noreferrer&quot;</code>. Once you leave JolkiYT,
              those services operate under their own privacy policies.
            </p>

            <h2>Contact</h2>
            <p>
              For privacy questions or requests, contact {email}. Operator country: {country}.
            </p>
          </>
        )}

        {page === 'terms' && (
          <>
            <p>
              By accessing JolkiYT and downloading companion files, you agree to the terms below. If
              you do not agree, do not use the site or download files from it.
            </p>

            <h2>Use of files</h2>
            <p>
              Companion files (such as prompts, guides, configs, or markdown documents) are shared
              for personal, educational, and reference use unless a specific file includes its own
              license terms. You may not resell hosted files directly as your own standalone
              product.
            </p>

            <h2>No warranty (&ldquo;as is&rdquo;)</h2>
            <p>
              All files, guides, prompts, links, and information on JolkiYT are provided{' '}
              <strong>&ldquo;as is&rdquo;</strong> and <strong>&ldquo;as available&rdquo;</strong>{' '}
              without warranties of any kind, whether express or implied, including fitness for a
              particular purpose, accuracy, security, or uninterrupted availability.
            </p>

            <h2>Use at your own risk</h2>
            <p>
              You download, inspect, and use any file at your own risk. Always review scripts,
              prompts, configs, and scan archives or executable files with antivirus software before
              running them on your system.
            </p>

            <h2>Third-party tools and pricing</h2>
            <p>
              Videos and companion files may reference third-party websites, software, AI services,
              or platforms. Those third-party services are governed by their own terms of use and
              privacy policies. Nothing on JolkiYT promises that any third-party tool will remain
              free, available, or unchanged, or that following a video or guide will produce a
              guaranteed result.
            </p>

            <h2>Optional subscriptions</h2>
            <p>
              Subscribing to the YouTube channel is always optional and is never required to access
              or download files hosted on this site.
            </p>

            <h2>Governing location &amp; contact</h2>
            <p>
              These terms are provided from {country}. Questions: {email}.
            </p>
          </>
        )}

        {page === 'disclaimer' && (
          <>
            <p>
              JolkiYT is an independent creator site, not affiliated with or endorsed by YouTube or
              Google. YouTube is a trademark of Google LLC. Any other product names, logos, or
              brands mentioned in videos or files belong to their respective owners.
            </p>

            <h2>Educational &amp; informational content</h2>
            <p>
              Videos, prompts, guides, and downloadable resources are shared for informational and
              experimental purposes. Software behavior, performance, pricing, quotas, and features
              of third-party tools can change at any time. No specific outcome, compatibility, or
              performance result is guaranteed.
            </p>

            <h2>External links and downloads</h2>
            <p>
              This site may link to third-party HTTPS websites or reference external tools. JolkiYT
              does not control, audit, or endorse third-party websites, downloads, or services, and
              is not responsible for their content, availability, or practices.
            </p>

            <h2>Contact</h2>
            <p>
              Questions or corrections: {email}. Country: {country}.
            </p>
          </>
        )}

        {page === 'copyright' && (
          <>
            <p>
              Original site design, logo, and companion files created for JolkiYT belong to the site
              operator unless otherwise credited in <code>THIRD_PARTY_NOTICES.md</code> or inside an
              individual file. Open-source packages and fonts retain their respective licenses.
            </p>

            <h2>Reporting copyright concerns</h2>
            <p>
              If you believe content hosted on JolkiYT infringes your copyright or other rights,
              send a clear written takedown notice to {email} including:
            </p>
            <ul>
              <li>Your full name and contact information.</li>
              <li>A description of the copyrighted work you believe was used without permission.</li>
              <li>The exact URL or file path on JolkiYT where the material appears.</li>
              <li>
                A good-faith statement that you are the rights holder (or authorized to act for
                them) and that the information in your notice is accurate.
              </li>
            </ul>
            <p>
              Valid requests will be reviewed promptly and the material will be removed or updated
              where appropriate. Jurisdiction: {country}.
            </p>
          </>
        )}
      </div>

      <nav className="legal-nav" aria-label="Legal pages">
        {(['privacy', 'terms', 'disclaimer', 'copyright'] as LegalPageId[]).map((id) => (
          <button
            key={id}
            type="button"
            className={`legal-nav-link${page === id ? ' is-active' : ''}`}
            onClick={() => onNavigateLegal(id)}
          >
            {PAGE_TITLES[id]}
          </button>
        ))}
      </nav>
    </article>
  );
}
