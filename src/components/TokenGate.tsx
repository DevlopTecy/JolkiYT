import { type FormEvent, useState } from 'react';
import { Lock } from 'lucide-react';
import { SITE_CONFIG } from '../config';
import { saveStoredToken, verifyRepoAccess } from '../lib/github';

interface TokenGateProps {
  initialError?: string | null;
  onUnlocked: (token: string) => void;
}

export function TokenGate({ initialError, onUnlocked }: TokenGateProps) {
  const [token, setToken] = useState('');
  const [remember, setRemember] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cleaned = token.trim();
    if (!cleaned) {
      setError('Enter your GitHub token first.');
      return;
    }

    setError(null);
    setVerifying(true);
    try {
      await verifyRepoAccess(cleaned);
      saveStoredToken(cleaned, remember);
      onUnlocked(cleaned);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify token.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <section className="card token-gate-card" aria-labelledby="owner-unlock-title">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div className="state-icon" aria-hidden="true">
          <Lock size={22} />
        </div>
        <h1 id="owner-unlock-title" className="page-title">
          Owner access
        </h1>
        <p className="state-copy">
          Use a fine-grained GitHub token scoped to {SITE_CONFIG.repoOwner}/{SITE_CONFIG.repoName} with Contents read and write. It stays only in this browser.
        </p>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="github-token-input" className="field-label">
            GitHub personal access token
          </label>
          <input
            id="github-token-input"
            type="password"
            className="input"
            placeholder="github_pat_..."
            autoComplete="off"
            spellCheck={false}
            value={token}
            onChange={(event) => setToken(event.target.value)}
          />
          <span className="field-hint">
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noopener noreferrer"
            >
              Create fine-grained token on GitHub
            </a>
          </span>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          <span>Remember on this device</span>
        </label>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={verifying}>
          {verifying ? 'Verifying...' : 'Unlock'}
        </button>
      </form>
    </section>
  );
}
