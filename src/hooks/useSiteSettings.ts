'use client';

import { useQuery } from '@tanstack/react-query';
import { siteConfig } from '@/config/site';
import { settingsApi } from '@/lib/api/settings';
import { queryKeys } from '@/lib/queryKeys';

export function useSiteSettings() {
  const query = useQuery({
    queryKey: queryKeys.settings.public,
    queryFn: settingsApi.getPublicSettings,
    staleTime: 30 * 1000,
    retry: 2,
    refetchOnWindowFocus: true,
  });

  const settings = query.data?.data;

  return {
    ...query,
    brandName: settings?.companyName?.trim() || siteConfig.brandName,
    logoUrl: settings?.logo?.url?.trim() || null,
    showNameWithLogo: settings?.showNameWithLogo ?? true,
  };
}

