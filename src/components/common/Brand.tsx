'use client';

/**
 * Dynamic Brand component powered by Site Settings (GET /api/v1/settings).
 * Values saved in Dashboard → Settings override the fallbacks from src/config/site.ts.
 */
import { useState } from 'react';
import Image from 'next/image';
import { Sprout } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { useSiteSettings } from '@/hooks/useSiteSettings';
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
  const { brandName, logoUrl, showNameWithLogo } = useSiteSettings();
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  const hasValidLogo = Boolean(logoUrl && failedLogoUrl !== logoUrl);
  const shouldShowName = !iconOnly && (!hasValidLogo || showNameWithLogo);

  const logoElement = hasValidLogo && logoUrl ? (
    <span
      className={cn(
        'relative inline-flex h-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card px-1.5 py-1 shadow-xs ring-1',
        inverted ? 'ring-primary-foreground/20' : 'ring-border/70',
        iconOnly && 'w-9 px-0.5',
      )}
    >
      <Image
        src={logoUrl}
        alt={brandName}
        width={120}
        height={32}
        sizes={iconOnly ? '36px' : '120px'}
        onError={() => setFailedLogoUrl(logoUrl)}
        className={cn(
          'h-7 object-contain',
          iconOnly ? 'w-7' : 'w-auto max-w-[112px]',
        )}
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
