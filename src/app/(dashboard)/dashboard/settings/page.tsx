import type { Metadata } from 'next';
import { SettingsForm } from './SettingsForm';

// Auth is client-side via RequireAuth; opt out of Next.js instant-navigation validation.
export const instant = false;

export const metadata: Metadata = {
  title: 'Settings',
};

export default function SettingsPage() {
  return <SettingsForm />;
}

