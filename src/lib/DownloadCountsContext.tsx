import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { buildCounterKey, fetchDownloadCounts, incrementDownloadCount } from './counters';
import type { VideoPost } from '../types';

interface DownloadCountsContextValue {
  getCount: (postId: string, fileId: string) => number | null;
  recordDownload: (postId: string, fileId: string) => Promise<void>;
}

const DownloadCountsContext = createContext<DownloadCountsContextValue>({
  getCount: () => null,
  recordDownload: async () => {},
});

interface DownloadCountsProviderProps {
  posts: readonly VideoPost[];
  children: ReactNode;
}

export function DownloadCountsProvider({ posts, children }: DownloadCountsProviderProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  const allKeys = useMemo(() => {
    const keys: string[] = [];
    for (const post of posts) {
      for (const file of post.files) {
        keys.push(buildCounterKey(post.id, file.id));
      }
    }
    return keys;
  }, [posts]);

  const keysSignature = allKeys.join('|');

  useEffect(() => {
    if (!keysSignature) return;
    let cancelled = false;
    const keys = keysSignature.split('|');
    void fetchDownloadCounts(keys).then((loaded) => {
      if (!cancelled) {
        setCounts((prev) => ({ ...prev, ...loaded }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [keysSignature]);

  const getCount = useCallback(
    (postId: string, fileId: string): number | null => {
      const key = buildCounterKey(postId, fileId);
      return Object.prototype.hasOwnProperty.call(counts, key) ? counts[key] : null;
    },
    [counts],
  );

  const recordDownload = useCallback(async (postId: string, fileId: string): Promise<void> => {
    const key = buildCounterKey(postId, fileId);
    const updated = await incrementDownloadCount(key);
    if (updated !== null) {
      setCounts((prev) => ({ ...prev, [key]: updated }));
    }
  }, []);

  const value = useMemo<DownloadCountsContextValue>(
    () => ({ getCount, recordDownload }),
    [getCount, recordDownload],
  );

  return (
    <DownloadCountsContext.Provider value={value}>
      {children}
    </DownloadCountsContext.Provider>
  );
}

export function useDownloadCounts(): DownloadCountsContextValue {
  return useContext(DownloadCountsContext);
}
