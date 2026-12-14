import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export interface SidiqBrandingState {
  pesantrenName: string;
  bgUrl: string;
}

const DEFAULT_BRANDING: SidiqBrandingState = {
  pesantrenName: 'Pondok Pesantren',
  bgUrl: '',
};

export function useSidiqBranding(): SidiqBrandingState {
  const [branding, setBranding] = useState<SidiqBrandingState>(DEFAULT_BRANDING);

  useEffect(() => {
    let cancelled = false;

    api
      .get<{ pesantrenName?: string; loginBackgroundUrl?: string }>('/integrations/sidiq/branding')
      .then(({ data }) => {
        if (cancelled || !data) return;
        setBranding({
          pesantrenName: data.pesantrenName?.trim() || 'Pondok Pesantren',
          bgUrl: data.loginBackgroundUrl?.trim() || '',
        });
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
