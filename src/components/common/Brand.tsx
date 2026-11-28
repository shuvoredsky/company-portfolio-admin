'use client';

/**
 * Dynamic Brand component powered by Site Settings (GET /api/v1/settings).
 * Values saved in Dashboard → Settings override the fallbacks from src/config/site.ts.
 */
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { Sprout } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { settingsApi } from '@/lib/api/settings';
import { queryKeys } from '@/lib/queryKeys';
import { cn } from '@/lib/utils';

export interface BrandProps {
  showSubtitle?: boolean;
  compact?: boolean;
  inverted?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export function Brand({
  showSubtitle = false,
  compact = false,
  inverted = false,
  iconOnly = false,
  className,
}: BrandProps) {
  const { data } = useQuery({
    queryKey: queryKeys.settings.public,
    queryFn: settingsApi.getPublicSettings,
    staleTime: 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const settings = data?.data;
  const brandName = settings?.companyName?.trim() || siteConfig.brandName;
  const logoUrl = settings?.logo?.url || null;
  const showNameWithLogo = settings?.showNameWithLogo ?? true;
  const shouldShowName = !iconOnly && (!logoUrl || showNameWithLogo);

  const logoElement = logoUrl ? (
    <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card/90 ring-1 ring-border/60">
      <Image
        src={logoUrl}
        alt={brandName}
        width={36}
        height={36}
        sizes="36px"
        className="h-9 w-9 object-contain"
      />
    </span>
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold shadow-xs',
        inverted
          ? 'bg-primary-foreground/15 text-primary-foreground ring-1 ring-primary-foreground/25'
          : 'bg-primary text-primary-foreground',
      )}
    >
      <Sprout className="h-4 w-4 shrink-0" />
      <span className="sr-only">{siteConfig.brandShortName}</span>
    </span>
  );

  if (iconOnly) {
    return (
      <span
        className={cn('inline-flex items-center justify-center select-none', className)}
        title={brandName}
      >
        {logoElement}
      </span>
    );
  }

  return (
    <div className={cn('inline-flex min-w-0 items-center gap-2.5 select-none', className)}>
      {logoElement}

      {shouldShowName ? (
        <div className="flex min-w-0 flex-col">
          <span
            className={cn(
              'truncate font-semibold tracking-tight',
              compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg',
              inverted ? 'text-primary-foreground' : 'text-foreground',
            )}
          >
            {brandName}
          </span>
          {showSubtitle ? (
            <span
              className={cn(
                'truncate text-xs',
                inverted
                  ? 'text-primary-foreground/80'
                  : 'text-muted-foreground',
              )}
            >
              {siteConfig.adminTitle}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
