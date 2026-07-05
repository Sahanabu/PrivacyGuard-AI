'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useI18n } from '@/context/I18nContext';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { authService } from '@/services/auth.service';
import { Moon, Sun, Monitor, Shield } from 'lucide-react';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const [name, setName] = useState(user?.name || '');
  const [org, setOrg] = useState(user?.organization || '');
  const [saving, setSaving] = useState(false);
  const [mfaQr, setMfaQr] = useState('');

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await authService.updateProfile({ name, organization: org });
      updateUser(res.data.data);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const setupMFA = async () => {
    try {
      const res = await authService.setupMFA();
      setMfaQr(res.data.data.qrCode);
    } catch (e) { console.error(e); }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('settings')}>
        <div className="max-w-2xl space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">{t('profile')}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>{t('name')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><Label>{t('organization')}</Label><Input value={org} onChange={(e) => setOrg(e.target.value)} /></div>
              <div><Label>{t('email')}</Label><Input value={user?.email || ''} disabled /></div>
              <Button onClick={saveProfile} disabled={saving}>{saving ? t('saving') : t('saveProfile')}</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">{t('language')}</CardTitle></CardHeader>
            <CardContent>
              <LanguageSwitcher />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">{t('appearance')}</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {[
                  { value: 'light' as const, icon: Sun, label: t('lightMode') },
                  { value: 'dark' as const, icon: Moon, label: t('darkMode') },
                  { value: 'system' as const, icon: Monitor, label: t('systemMode') },
                ].map((th) => (
                  <Button key={th.value} variant={theme === th.value ? 'default' : 'outline'} size="sm"
                    onClick={() => setTheme(th.value)}>
                    <th.icon className="h-4 w-4 mr-1" /> {th.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4" /> {t('security')}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Multi-factor authentication: {user?.mfaEnabled ? t('mfaEnabled') : t('mfaDisabled')}
              </p>
              {!user?.mfaEnabled && (
                <Button variant="outline" onClick={setupMFA}>{t('setupMfa')}</Button>
              )}
              {mfaQr && <img src={mfaQr} alt="MFA QR Code" className="w-48 h-48 mx-auto" />}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
