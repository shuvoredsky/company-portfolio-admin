import { api } from './client';
import { AdminSiteSettings, ApiResponse, PublicSiteSettings } from './types';

export const settingsApi = {
  getPublicSettings: (): Promise<ApiResponse<PublicSiteSettings>> =>
    api.get<PublicSiteSettings>('/settings'),

  getAdminSettings: (): Promise<ApiResponse<AdminSiteSettings | null>> =>
    api.get<AdminSiteSettings | null>('/settings/admin'),

  saveSettings: (
    formData: FormData,
  ): Promise<ApiResponse<AdminSiteSettings>> =>
    api.put<AdminSiteSettings>('/settings/admin', formData),
};

