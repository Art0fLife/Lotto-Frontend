'use client';

import { useEffect } from 'react';
import { finishGlobalLoading, startGlobalLoading } from '@/lib/api';

export default function GlobalFetchTracker() {
  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      startGlobalLoading();
      try {
        return await originalFetch(...args);
      } finally {
        finishGlobalLoading();
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}
