'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Shield, Clock, XCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { consentService } from '@/services/consent.service';
import { Consent } from '@/types/consent';
import { DATA_TYPES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/context/I18nContext';

const HIGH_RISK_TYPES = ['aadhaar', 'pan', 'bank_account', 'credit_card', 'passport'];
const MEDIUM_RISK_TYPES = ['phone', 'address'];

const RETENTION_OPTIONS = [
  { value: '24h', label: '24 Hours' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
];

const AI_PROVIDERS = [
  { value: 'gemini', label: 'Gemini' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'internal', label: 'Internal AI' },
];

const PROCESSING_LOCATIONS = [
  { value: 'org_server', label: 'Organization Server' },
  { value: 'cloud', label: 'Cloud AI' },
  { value: 'local', label: 'Local AI' },
];

const DATA_TYPE_REASONS: Record<string, string> = {
  name: 'Required to personalize AI-generated reports.',
  email: 'Required to send the AI-generated report.',
  phone: 'Required for identity verification.',
  aadhaar: 'Required for government-mandated identity checks.',
  pan: 'Required for financial compliance verification.',
  passport: 'Required for international identity verification.',
  bank_account: 'Required for financial transaction analysis.',
  credit_card: 'Required for payment risk assessment.',
  address: 'Required for location-based compliance checks.',
  all: 'Full data access for comprehensive AI analysis.',
};

function getRiskLevel(dataTypes: string[]) {
  const highCount = dataTypes.filter((t) => HIGH_RISK_TYPES.includes(t)).length;
  const medCount = dataTypes.filter((t) => MEDIUM_RISK_TYPES.includes(t)).length;
  if (highCount >= 2 || dataTypes.includes('all')) return 'high';
  if (highCount === 1 || medCount >= 2) return 'medium';
  return 'low';
}

function getRiskReasons(dataTypes: string[]) {
  return dataTypes
    .filter((t) => HIGH_RISK_TYPES.includes(t) || MEDIUM_RISK_TYPES.includes(t))
    .map((t) => `${t.replace('_', ' ')} selected`);
}

type FormState = {
  dataTypes: string[];
  purpose: string;
  aiProcessing: boolean;
  aiProviders: string[];
  retentionPeriod: string;
  dataSharing: boolean;
  processingLocation: string;
  policyAgreed: boolean;
  policyUnderstand: boolean;
};

const DEFAULT_FORM: FormState = {
  dataTypes: [],
  purpose: '',
  aiProcessing: false,
  aiProviders: ['gemini'],
  retentionPeriod: '30d',
  dataSharing: false,
  processingLocation: 'org_server',
  policyAgreed: false,
  policyUnderstand: false,
};

export default function ConsentManagementPage() {
  const { t } = useI18n();
  const [consents, setConsents] = useState<Consent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [withdrawTarget, setWithdrawTarget] = useState<string | null>(null);

  const loadConsents = () => {
    consentService.getAll().then((res) => setConsents(res.data.data)).catch(console.error);
  };

  useEffect(() => { loadConsents(); }, []);

  const toggleDataType = (type: string) => {
    setForm((prev) => ({
      ...prev,
      dataTypes: prev.dataTypes.includes(type)
        ? prev.dataTypes.filter((t) => t !== type)
        : [...prev.dataTypes, type],
    }));
  };

  const toggleAiProvider = (provider: string) => {
    setForm((prev) => ({
      ...prev,
      aiProviders: prev.aiProviders.includes(provider)
        ? prev.aiProviders.filter((p) => p !== provider)
        : [...prev.aiProviders, provider],
    }));
  };

  const riskLevel = getRiskLevel(form.dataTypes);
  const riskReasons = getRiskReasons(form.dataTypes);

  const canSubmit =
    form.purpose.trim() &&
    form.dataTypes.length > 0 &&
    form.policyAgreed &&
    form.policyUnderstand;

  const handleGrant = async () => {
    if (!canSubmit) return;
    setLoading(true);
    try {
      await consentService.grant({
        ...form,
        dataRetention: RETENTION_OPTIONS.find((r) => r.value === form.retentionPeriod)?.label,
      });
      setShowForm(false);
      setShowSummary(false);
      setForm(DEFAULT_FORM);
      loadConsents();
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleWithdrawConfirm = async () => {
    if (!withdrawTarget) return;
    await consentService.withdraw(withdrawTarget);
    setWithdrawTarget(null);
    loadConsents();
  };

  const riskColor = riskLevel === 'high' ? 'text-red-400 bg-red-500/10 border-red-500/30'
    : riskLevel === 'medium' ? 'text-orange-400 bg-orange-500/10 border-orange-500/30'
    : 'text-green-400 bg-green-500/10 border-green-500/30';

  const retentionLabel = RETENTION_OPTIONS.find((r) => r.value === form.retentionPeriod)?.label ?? '30 Days';

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('consent')}>
        <div className="flex justify-between items-center mb-6">
          <p className="text-muted-foreground">{t('consentSubtitle')}</p>
          <div className="flex gap-2">
            <Link href="/consent-management/consent-history">
              <Button variant="outline" size="sm"><Clock className="h-4 w-4 mr-1" /> {t('history')}</Button>
            </Link>
            <Button size="sm" onClick={() => { setShowForm(!showForm); setShowSummary(false); }}>
              <Plus className="h-4 w-4 mr-1" /> {t('grantConsent')}
            </Button>
          </div>
        </div>

        {/* Consent Form */}
        {showForm && !showSummary && (
          <Card className="mb-6">
            <CardHeader><CardTitle className="text-base">{t('newConsent')}</CardTitle></CardHeader>
            <CardContent className="space-y-5">

              {/* Purpose */}
              <div>
                <Label>{t('purpose')}</Label>
                <Input placeholder={t('purposePlaceholder')} value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="mt-1" />
              </div>

              {/* Data Types with reasons */}
              <div>
                <Label>{t('dataTypes')}</Label>
                <div className="space-y-2 mt-2">
                  {DATA_TYPES.map((dt) => (
                    <div key={dt.value}
                      onClick={() => toggleDataType(dt.value)}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        form.dataTypes.includes(dt.value)
                          ? 'bg-primary/10 border-primary'
                          : 'border-border hover:border-primary/40'
                      }`}>
                      <input type="checkbox" readOnly checked={form.dataTypes.includes(dt.value)}
                        aria-label={`Select ${dt.label}`}
                        className="mt-0.5 accent-primary" />
                      <div>
                        <p className="text-sm font-medium">{dt.label}</p>
                        <p className="text-xs text-muted-foreground">{DATA_TYPE_REASONS[dt.value]}</p>
                      </div>
                      {HIGH_RISK_TYPES.includes(dt.value) && (
                        <Badge variant="danger" className="ml-auto text-[10px] shrink-0">High Risk</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Level (dynamic) */}
              {form.dataTypes.length > 0 && (
                <div className={`p-3 rounded-lg border ${riskColor}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-semibold text-sm">
                      Risk Level: {riskLevel === 'high' ? t('riskHigh') : riskLevel === 'medium' ? t('riskMedium') : t('riskLow')}
                    </span>
                  </div>
                  {riskReasons.length > 0 && (
                    <ul className="text-xs space-y-0.5 ml-6 list-disc">
                      {riskReasons.map((r) => <li key={r}>{r}</li>)}
                    </ul>
                  )}
                </div>
              )}

              {/* AI Processing */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input type="checkbox" checked={form.aiProcessing}
                    onChange={(e) => setForm({ ...form, aiProcessing: e.target.checked })} />
                  {t('allowAi')}
                </label>
              </div>

              {/* AI Providers */}
              {form.aiProcessing && (
                <div>
                  <Label>{t('aiProviders')}</Label>
                  <div className="flex gap-3 mt-2 flex-wrap">
                    {AI_PROVIDERS.map((p) => (
                      <label key={p.value} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={form.aiProviders.includes(p.value)}
                          onChange={() => toggleAiProvider(p.value)} />
                        {p.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Retention Period */}
              <div>
                <Label>{t('retentionPeriod')}</Label>
                <div className="flex gap-3 mt-2 flex-wrap">
                  {RETENTION_OPTIONS.map((r) => (
                    <label key={r.value} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="retention" value={r.value}
                        checked={form.retentionPeriod === r.value}
                        onChange={() => setForm({ ...form, retentionPeriod: r.value })} />
                      {r.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Data Sharing */}
              <div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.dataSharing}
                    onChange={(e) => setForm({ ...form, dataSharing: e.target.checked })} />
                  {t('dataSharing')}
                </label>
              </div>

              {/* Processing Location */}
              <div>
                <Label>{t('processingLocation')}</Label>
                <div className="flex gap-3 mt-2 flex-wrap">
                  {PROCESSING_LOCATIONS.map((loc) => (
                    <label key={loc.value} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="location" value={loc.value}
                        checked={form.processingLocation === loc.value}
                        onChange={() => setForm({ ...form, processingLocation: loc.value })} />
                      {loc.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Policy Agreement */}
              <div className="space-y-2 pt-2 border-t border-border">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.policyAgreed}
                    onChange={(e) => setForm({ ...form, policyAgreed: e.target.checked })} />
                  {t('policyAgree')}
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.policyUnderstand}
                    onChange={(e) => setForm({ ...form, policyUnderstand: e.target.checked })} />
                  {t('policyUnderstand')}
                </label>
              </div>

              <Button onClick={() => setShowSummary(true)} disabled={!canSubmit} className="w-full">
                Review & Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Consent Summary */}
        {showForm && showSummary && (
          <Card className="mb-6 border-primary/30">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" /> {t('consentSummary')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground mb-1">Purpose</p>
                  <p className="font-medium">{form.purpose}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground mb-1">Retention</p>
                  <p className="font-medium">{retentionLabel}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground mb-1">AI Provider</p>
                  <p className="font-medium">{form.aiProcessing ? form.aiProviders.join(', ') || 'None' : 'Blocked'}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground mb-1">Processing</p>
                  <p className="font-medium">{PROCESSING_LOCATIONS.find((l) => l.value === form.processingLocation)?.label}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground mb-1">Data Sharing</p>
                  <p className="font-medium">{form.dataSharing ? 'Allowed' : 'Organization Only'}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground mb-1">Encryption</p>
                  <p className="font-medium text-green-400">AES-256 ✓</p>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground mb-1">Selected Data</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {form.dataTypes.map((dt) => (
                    <Badge key={dt} variant="info">{dt.replace('_', ' ')}</Badge>
                  ))}
                </div>
              </div>
              <div className={`p-3 rounded-lg border ${riskColor}`}>
                <span className="font-semibold">Risk: </span>
                {riskLevel === 'high' ? t('riskHigh') : riskLevel === 'medium' ? t('riskMedium') : t('riskLow')}
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setShowSummary(false)}>Back</Button>
                <Button className="flex-1" onClick={handleGrant} disabled={loading}>
                  {loading ? 'Granting...' : t('grantConsentBtn')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Withdraw Confirmation Dialog */}
        {withdrawTarget && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <Card className="w-full max-w-sm mx-4">
              <CardContent className="pt-6 text-center space-y-4">
                <XCircle className="h-10 w-10 text-destructive mx-auto" />
                <div>
                  <p className="font-semibold text-base">{t('withdrawConfirmTitle')}</p>
                  <p className="text-sm text-muted-foreground mt-1">{t('withdrawConfirmDesc')}</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setWithdrawTarget(null)}>{t('cancel')}</Button>
                  <Button variant="destructive" className="flex-1" onClick={handleWithdrawConfirm}>{t('confirmWithdraw')}</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Consent Cards */}
        <div className="grid gap-4">
          {consents.map((consent) => (
            <Card key={consent._id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Shield className="h-4 w-4 text-primary shrink-0" />
                      <span className="font-medium truncate">{consent.purpose}</span>
                      <Badge variant={consent.status === 'active' ? 'success' : 'danger'}>{consent.status}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {consent.dataTypes.map((type) => (
                        <Badge key={type} variant="info">{type.replace('_', ' ')}</Badge>
                      ))}
                    </div>
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      <p>{t('granted')}: {formatDate(consent.grantedAt)} | AI: {consent.aiProcessing ? (consent.aiProviders?.join(', ') || t('mfaEnabled')) : 'Blocked'}</p>
                      <p>Retention: {consent.dataRetention} | Sharing: {consent.dataSharing ? 'Allowed' : 'Org Only'}</p>
                      {consent.expiresAt && (
                        <p className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {t('consentExpires')}: {formatDate(consent.expiresAt)}
                        </p>
                      )}
                    </div>
                  </div>
                  {consent.status === 'active' && (
                    <Button variant="ghost" size="sm" onClick={() => setWithdrawTarget(consent._id)} className="shrink-0">
                      <XCircle className="h-4 w-4 mr-1 text-destructive" /> {t('withdraw')}
                    </Button>
                  )}
                  {consent.status === 'withdrawn' && (
                    <CheckCircle className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {!consents.length && (
            <Card><CardContent className="py-12 text-center text-muted-foreground">{t('noConsents')}</CardContent></Card>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
