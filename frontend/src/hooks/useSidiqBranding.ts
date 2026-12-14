import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export interface SidiqBrandingState {
  pesantrenName: string;
  bgUrl: string;
  primaryColor: string;
}

const CACHE_KEY = 'sidiq_branding_cache';

const DEFAULT_BRANDING: SidiqBrandingState = {
  pesantrenName: 'Pondok Pesantren',
  bgUrl: '',
  primaryColor: '',
};

function readCachedBranding(): SidiqBrandingState {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULT_BRANDING;
    const parsed = JSON.parse(raw);
    return {
      pesantrenName: typeof parsed.pesantrenName === 'string' && parsed.pesantrenName.trim()
        ? parsed.pesantrenName.trim()
        : DEFAULT_BRANDING.pesantrenName,
      bgUrl: typeof parsed.bgUrl === 'string' ? parsed.bgUrl : '',
      primaryColor: typeof parsed.primaryColor === 'string' ? parsed.primaryColor : '',
    };
  } catch {
    return DEFAULT_BRANDING;
  }
}

export function useSidiqBranding(): SidiqBrandingState {
  const [branding, setBranding] = useState<SidiqBrandingState>(readCachedBranding);

  useEffect(() => {
    let cancelled = false;

    api
      .get<{ pesantrenName?: string; loginBackgroundUrl?: string; primaryColor?: string }>(
        '/integrations/sidiq/branding',
      )
      .then(({ data }) => {
        if (cancelled || !data) return;
        const next: SidiqBrandingState = {
          pesantrenName: data.pesantrenName?.trim() || 'Pondok Pesantren',
          bgUrl: data.loginBackgroundUrl?.trim() || '',
          primaryColor: data.primaryColor?.trim() || '',
        };
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        setBranding(next);
      })
      .catch(() => {
        /* fallback default tetap digunakan saat offline / test */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return branding;
}
