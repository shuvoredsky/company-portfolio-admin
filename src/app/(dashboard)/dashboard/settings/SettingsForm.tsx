'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Info, RotateCcw, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/ErrorState';
import { ImageUpload } from '@/components/common/ImageUpload';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { siteConfig } from '@/config/site';
import { settingsApi } from '@/lib/api/settings';
import { ApiError } from '@/lib/api/types';
import { queryKeys } from '@/lib/queryKeys';

const PHONE_REGEX = /^[0-9+\-\s()]+$/;
const MAX_ADDRESS_LENGTH = 300;

const FORM_FIELDS = [
  'companyName',
  'address',
  'phone',
  'email',
  'showNameWithLogo',
] as const;
type SettingsFieldName = (typeof FORM_FIELDS)[number];

const settingsSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must not exceed 100 characters'),
  address: z
    .string()
    .trim()
    .max(MAX_ADDRESS_LENGTH, 'Address must not exceed 300 characters'),
  phone: z
    .string()
    .trim()
    .max(20, 'Phone must not exceed 20 characters')
    .refine(
      (val) => val === '' || (val.length >= 6 && PHONE_REGEX.test(val)),
      {
        message:
          'Phone must be 6–20 chars (digits, spaces, +, -, and parentheses only)',
      },
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, 'Email must not exceed 254 characters')
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Please enter a valid email address',
    }),
  showNameWithLogo: z.boolean(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export function SettingsForm() {
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.settings.admin,
    queryFn: settingsApi.getAdminSettings,
  });

  const savedSettings = data?.data ?? null;
  const isInitialSetup = data !== undefined && savedSettings === null;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      companyName: siteConfig.brandName,
      address: '',
      phone: '',
      email: '',
      showNameWithLogo: true,
    },
  });

  useEffect(() => {
    if (data === undefined) return;
    if (savedSettings) {
      reset({
        companyName: savedSettings.companyName,
        address: savedSettings.address ?? '',
        phone: savedSettings.phone ?? '',
        email: savedSettings.email ?? '',
        showNameWithLogo: savedSettings.showNameWithLogo,
      });
    } else {
      reset({
        companyName: siteConfig.brandName,
        address: '',
        phone: '',
        email: '',
        showNameWithLogo: true,
      });
    }
  }, [data, savedSettings, reset]);

  const addressValue = useWatch({ control, name: 'address' }) ?? '';
  const showNameWithLogoValue =
    useWatch({ control, name: 'showNameWithLogo' }) ?? true;

  const existingLogoUrl = savedSettings?.logo?.url;
  const effectiveLogoExists = Boolean(
    logoFile || (existingLogoUrl && !removeLogo),
  );
  const hasChanges = isDirty || Boolean(logoFile) || removeLogo || isInitialSetup;

  const mutation = useMutation({
    mutationFn: (values: SettingsFormValues) => {
      const formData = new FormData();
      formData.append('companyName', values.companyName);
      formData.append('showNameWithLogo', String(values.showNameWithLogo));
      formData.append('address', values.address);
      formData.append('phone', values.phone);
      formData.append('email', values.email);

      if (logoFile) {
        formData.append('image', logoFile);
      } else if (removeLogo) {
        formData.append('removeLogo', 'true');
      }

      return settingsApi.saveSettings(formData);
    },
    onSuccess: async () => {
      setLogoFile(null);
      setRemoveLogo(false);
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
      toast.success('Site settings saved successfully');
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError) {
        if (err.status === 400 && err.errorSources.length > 0) {
          let mapped = false;
          for (const source of err.errorSources) {
            const key = String(source.path) as SettingsFieldName;
            if (FORM_FIELDS.includes(key)) {
              setError(key, { type: 'server', message: source.message });
              mapped = true;
            }
          }
          if (mapped) return;
        }
        toast.error(err.message || 'Failed to save site settings');
        return;
      }
      toast.error('Failed to save site settings');
    },
  });

  const onSubmit = (values: SettingsFormValues) => {
    if (mutation.isPending) return;
    mutation.mutate(values);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Site Settings"
          description="Manage your company brand name, logo, and public contact information."
        />
        <Card>
          <CardContent className="space-y-5 p-6">
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
            <Skeleton className="h-44 w-full rounded-xl" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Site Settings"
          description="Manage your company brand name, logo, and public contact information."
        />
        <ErrorState
          title="Unable to load site settings"
          message={
            error instanceof ApiError
              ? error.message
              : 'Something went wrong while fetching site settings.'
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site Settings"
        description="Manage your company brand name, logo, and public contact information."
        actions={
          isInitialSetup ? (
            <Badge variant="warning">Not saved yet — using defaults</Badge>
          ) : undefined
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm text-secondary-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          These details appear on the public website (navbar, footer and contact
          page) and in this admin panel. Changes can take about a minute to
          appear on the public website.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-6"
          >
            {/* Company Name */}
            <FormField
              id="settings-company-name"
              label="Company Name"
              required
              error={errors.companyName?.message}
              hint={
                isInitialSetup
                  ? 'Pre-filled from default config. Click Save Settings to store it in the database.'
                  : undefined
              }
            >
              <Input
                id="settings-company-name"
                type="text"
                placeholder="Your Agriculture Co."
                hasError={Boolean(errors.companyName)}
                {...register('companyName')}
              />
            </FormField>

            {/* Address with counter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="settings-address"
                  className="text-sm font-medium text-foreground"
                >
                  Address (optional)
                </label>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {addressValue.length} / {MAX_ADDRESS_LENGTH}
                </span>
              </div>
              <Textarea
                id="settings-address"
                rows={3}
                maxLength={MAX_ADDRESS_LENGTH}
                placeholder="Via dell'Agricoltura 12, 00100 Roma, Italy"
                hasError={Boolean(errors.address)}
                {...register('address')}
              />
              {errors.address ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.address.message}
                </p>
              ) : null}
            </div>

            {/* Phone & Email */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField
                id="settings-phone"
                label="Phone Number (optional)"
                error={errors.phone?.message}
              >
                <Input
                  id="settings-phone"
                  type="tel"
                  placeholder="+39 06 1234 5678"
                  hasError={Boolean(errors.phone)}
                  {...register('phone')}
                />
              </FormField>

              <FormField
                id="settings-email"
                label="Email Address (optional)"
                error={errors.email?.message}
              >
                <Input
                  id="settings-email"
                  type="email"
                  placeholder="info@company-example.com"
                  hasError={Boolean(errors.email)}
                  {...register('email')}
                />
              </FormField>
            </div>

            {/* Logo Upload & Remove */}
            <div className="space-y-3 border-t border-border pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Company Logo (optional)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    JPEG, PNG, or WebP up to 5MB. SVG files are not allowed.
                  </p>
                </div>

                {existingLogoUrl && !logoFile ? (
                  removeLogo ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRemoveLogo(false)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Undo remove</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRemoveLogo(true)}
                      className="border-destructive/30 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove logo</span>
                    </Button>
                  )
                ) : null}
              </div>

              <div className="max-w-md">
                <ImageUpload
                  id="settings-logo"
                  value={logoFile}
                  existingImageUrl={removeLogo ? undefined : existingLogoUrl}
                  onChange={(file) => {
                    setLogoFile(file);
                    if (file) setRemoveLogo(false);
                  }}
                  disabled={mutation.isPending}
                />
              </div>

              {/* Show company name next to logo switch */}
              <div className="space-y-1 pt-2">
                <Switch
                  id="settings-show-name"
                  checked={showNameWithLogoValue}
                  disabled={!effectiveLogoExists || mutation.isPending}
                  onCheckedChange={(checked) =>
                    setValue('showNameWithLogo', checked, {
                      shouldDirty: true,
                    })
                  }
                  label="Show company name next to the logo"
                />
                {!effectiveLogoExists ? (
                  <p className="pl-1 text-xs text-muted-foreground">
                    Upload a logo first to control whether the company name
                    appears beside it.
                  </p>
                ) : null}
              </div>
            </div>

            {/* Submit */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
              <Button
                type="submit"
                size="lg"
                disabled={!hasChanges || mutation.isPending}
                isLoading={mutation.isPending}
              >
                {!mutation.isPending ? (
                  <Save className="h-4 w-4" aria-hidden="true" />
                ) : null}
                <span>Save Settings</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

