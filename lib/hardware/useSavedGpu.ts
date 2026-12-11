'use client';

import { useCallback, useEffect, useState } from 'react';
import { findGpuBySlug } from '@/lib/hardware/gpuData';

const STORAGE_KEY = 'nd_saved_gpu';
const CHANGE_EVENT = 'nd:gpu-change';

export function useSavedGpu(fallbackSlug = 'rtx-5080') {
  const [savedGpuSlug, setSavedGpuSlug] = useState<string>(fallbackSlug);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored && findGpuBySlug(stored)) {
        setSavedGpuSlug(stored);
      }
    } catch {
      // localStorage may be unavailable in restricted contexts
    }
    setHydrated(true);

    const onSync = (event: Event) => {
      const custom = event as CustomEvent<{ slug?: string }>;
      const next = custom.detail?.slug;
      if (next && findGpuBySlug(next)) {
        setSavedGpuSlug(next);
      }
    };
    window.addEventListener(CHANGE_EVENT, onSync);
    return () => window.removeEventListener(CHANGE_EVENT, onSync);
  }, []);

  const saveGpuSlug = useCallback((slug: string) => {
    if (!findGpuBySlug(slug)) return;
    setSavedGpuSlug(slug);
    try {
      window.localStorage.setItem(STORAGE_KEY, slug);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { slug } }));
  }, []);

  return { savedGpuSlug, saveGpuSlug, hydrated };
}
