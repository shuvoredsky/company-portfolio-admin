/**
 * Fallback branding configuration for the Admin Dashboard.
 * Values saved in Dashboard → Settings override these fallbacks at runtime.
 */
export const siteConfig = {
  brandName: 'Company Name',
  brandShortName: 'CN',
  adminTitle: 'Admin Panel',
  tagline: 'Cultivating sustainable growth and modern agricultural excellence.',
  description:
    'Admin dashboard for managing banners, blogs, recruitment posts, and customer inquiries.',
} as const;

export type SiteConfig = typeof siteConfig;

