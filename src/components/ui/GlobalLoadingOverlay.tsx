'use client';

import { useEffect, useState } from 'react';
import { subscribeGlobalLoading } from '@/lib/api';

export default function GlobalLoadingOverlay() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeGlobalLoading(setIsLoading);
    return unsubscribe;
  }, []);

  if (!isLoading) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[999999] flex items-center justify-center bg-black/35 backdrop-blur-[1px]">
      <div className="flex items-center gap-3 rounded-xl bg-white/95 px-4 py-3 shadow-lg">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-r-transparent" />
        <span className="text-md font-medium text-gray-700">Loading...</span>
      </div>
    </div>
  );
}
