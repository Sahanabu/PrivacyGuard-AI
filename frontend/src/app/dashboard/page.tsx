'use client';

import { useEffect, useState } from 'react';
import { Shield, Brain, FileCheck, AlertTriangle, Activity, CheckCircle2, ArrowDown, Lock, UserCheck, Zap, XCircle, ChevronRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ScoreCard } from '@/components/dashboard/ScoreCard';
import { ActivityChart, RiskChart } from '@/components/analytics/Charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { reportService } from '@/services/report.service';
import { DashboardData } from '@/types/report';
import { formatDate, getRiskColor } from '@/lib/utils';
import { useI18n } from '@/context/I18nContext';

const PIPELINE_STEPS = [
  { icon: '📄', label: 'Upload Document' },
  { icon: '🔍', label: 'PII Detection' },
  { icon: '🏷️', label: 'Data Classification' },
  { icon: '✅', label: 'Consent Verification' },
  { icon: '⚖️', label: 'Risk Assessment' },
  { icon: '🔒', label: 'Anonymization' },
  { icon: '🤖', label: 'Gemini AI' },
  { icon: '🛡️', label: 'Secure Response' },
];

const PII_LABELS: Record<string, string> = {
  name: 'Full Name', email: 'Email Address', phone: 'Phone Number',
  aadhaar: 'Aadhaar Number', pan: 'PAN Card', passport: 'Passport Number',
  bank_account: 'Bank Account', credit_card: 'Credit Card', address: 'Address', ssn: 'SSN',
};

const COMPLIANCE_FRAMEWORKS = ['gdpr', 'dpdp', 'iso27001', 'hipaa'];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useI18n();

  useEffect(() => {
    reportService.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout title="Dashboard">
          <div className="flex items-center justify-center h-64">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  const scores = data?.scores;
  const privacyScore = scores?.privacyScore ?? 0;
  const riskLevel = scores?.riskLevel ?? 'low';
  const aiTotal = (data?.aiBlocked ?? 0) + (data?.aiProtected ?? 0);
  const aiBlocked = data?.aiBlocked ?? 0;
  const aiProtected = data?.aiProtected ?? 0;
  const detectedPii = data?.detectedPiiTypes ?? [];
  const complianceStatus = data?.complianceStatus ?? [];
  const recommendations = data?.recommendations ?? [];
  const privacyIssues = data?.privacyIssues ?? [];
  const latestScan = data?.latestScan;

  // Gateway checks — derived from real data
  const consentVerified = (data?.activeConsents ?? 0) > 0;
  const dataAnonymized = (latestScan?.anonymizedText?.length ?? 0) > 0;
  const encryptionApplied = (scores?.encryptionStatus ?? 0) > 0;
  const safeForAI = consentVerified && dataAnonymized;

  const gatewayChecks = [
    { icon: UserCheck, label: 'Consent Verified', ok: consentVerified },
    { icon: Lock, label: 'Data Anonymized', ok: dataAnonymized },
    { icon: Shield, label: 'Encryption Applied', ok: encryptionApplied },
    { icon: CheckCircle2, label: 'Safe for AI Processing', ok: safeForAI },
  ];

  // Compliance map
  const complianceMap = Object.fromEntries(complianceStatus.map((c) => [c._id, c]));

  // Before/After from latest scan
  const beforeLines = latestScan?.sensitiveItems?.slice(0, 4).map((i) => i.value) ?? ['Rahul Sharma', '9876543210', 'rahul@gmail.com', '1234 5678 9012'];
  const afterLines = latestScan?.sensitiveItems?.slice(0, 4).map((i) => i.maskedValue || '***********') ?? ['************', '*******3210', 'r****@gmail.com', '**** **** ****'];

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('welcome')}>
        <div className="space-y-6">

          {/* Score Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ScoreCard title={t('privacyScore')} score={privacyScore}
              icon={<Shield className="h-5 w-5" />} color="from-green-500 to-emerald-500" />
            <ScoreCard title={t('aiTrustScore')} score={scores?.aiTrustScore ?? 0}
              icon={<Brain className="h-5 w-5" />} color="from-blue-500 to-cyan-500" />
            <ScoreCard title={t('complianceScore')} score={scores?.complianceScore ?? 0}
              icon={<FileCheck className="h-5 w-5" />} color="from-purple-500 to-pink-500" />
            <ScoreCard title={t('riskLevel')} score={riskLevel === 'low' ? 90 : riskLevel === 'medium' ? 60 : riskLevel === 'high' ? 30 : 10}
              icon={<AlertTriangle className="h-5 w-5" />} color="from-orange-500 to-red-500"
              subtitle={riskLevel.toUpperCase()} />
          </div>

          {/* AI Safety Gateway + Pipeline */}
          <div className="grid lg:grid-cols-2 gap-6">

            {/* AI Safety Gateway */}
            <Card className={safeForAI ? 'border-green-500/30 bg-green-500/5' : 'border-yellow-500/30 bg-yellow-500/5'}>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className={`h-5 w-5 ${safeForAI ? 'text-green-500' : 'text-yellow-500'}`} /> AI Safety Gateway
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {gatewayChecks.map(({ icon: Icon, label, ok }) => (
                  <div key={label} className="flex items-center gap-3">
                    {ok
                      ? <Icon className="h-4 w-4 text-green-500" />
                      : <XCircle className="h-4 w-4 text-yellow-500" />}
                    <span className="text-sm font-medium">{label}</span>
                    <Badge variant={ok ? 'success' : 'warning'} className="ml-auto text-[10px]">
                      {ok ? 'Active' : 'Pending'}
                    </Badge>
                  </div>
                ))}
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    {safeForAI
                      ? 'All checks passed. Data is sanitized and safe for AI processing.'
                      : 'Some checks are pending. Complete consent and anonymization before AI processing.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* AI Processing Pipeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" /> AI Processing Pipeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center gap-1">
                  {PIPELINE_STEPS.map((step, i) => (
                    <div key={step.label} className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-3 w-full px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors">
                        <span className="text-base">{step.icon}</span>
                        <span className="text-sm">{step.label}</span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-500 ml-auto" />
                      </div>
                      {i < PIPELINE_STEPS.length - 1 && (
                        <ArrowDown className="h-3 w-3 text-muted-foreground my-0.5" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detected PII + Before/After + AI Usage */}
          <div className="grid lg:grid-cols-3 gap-6">

            {/* Detected PII — dynamic */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" /> Sensitive Data Detected
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {detectedPii.length ? detectedPii.slice(0, 6).map(({ type, count }) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0" />
                      <span className="text-sm">{PII_LABELS[type] || type}</span>
                    </div>
                    <Badge variant="warning" className="text-[10px]">{count}</Badge>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No sensitive data detected yet</p>
                )}
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    Total: <span className="font-bold text-foreground">{scores?.sensitiveDataCount ?? 0}</span> sensitive fields across all scans
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Before / After — dynamic from latest scan */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" /> Before vs After Protection
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="text-[10px] text-red-400 font-semibold mb-1.5">ORIGINAL (Unprotected)</p>
                    {beforeLines.map((line, i) => (
                      <p key={i} className="text-xs font-mono truncate">{line}</p>
                    ))}
                  </div>
                  <div className="flex justify-center">
                    <ArrowDown className="h-4 w-4 text-green-500" />
                  </div>
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                    <p className="text-[10px] text-green-400 font-semibold mb-1.5">PROTECTED (Anonymized)</p>
                    {afterLines.map((line, i) => (
                      <p key={i} className="text-xs font-mono truncate">{line}</p>
                    ))}
                  </div>
                  {!latestScan && (
                    <p className="text-[10px] text-muted-foreground text-center">Showing sample data — run a scan to see real results</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* AI Usage — dynamic */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Brain className="h-4 w-4 text-blue-500" /> AI Requests Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold">{aiTotal}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total Requests</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-red-500" />
                      <span className="text-sm">Blocked</span>
                    </div>
                    <span className="font-bold text-red-500">{aiBlocked}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Protected</span>
                    </div>
                    <span className="font-bold text-green-500">{aiProtected}</span>
                  </div>
                </div>
                {aiTotal > 0 && (
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Protection Rate</span>
                      <span>{Math.round((aiProtected / aiTotal) * 100)}%</span>
                    </div>
                    <Progress value={Math.round((aiProtected / aiTotal) * 100)} className="h-2" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Privacy Score Explanation + Compliance Status + AI Recommendations */}
          <div className="grid lg:grid-cols-3 gap-6">

            {/* Privacy Score Explanation — dynamic */}
            <Card className={privacyScore < 50 ? 'border-red-500/30' : privacyScore < 75 ? 'border-yellow-500/30' : 'border-green-500/30'}>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4" /> Privacy Score: {privacyScore}%
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  Why is your score {privacyScore < 50 ? 'low' : privacyScore < 75 ? 'moderate' : 'high'}?
                </p>
                {privacyIssues.length ? privacyIssues.map((item, i) => (
                  <div key={i} className="space-y-0.5">
                    <div className="flex items-center gap-2 text-sm text-red-400">
                      <XCircle className="h-3.5 w-3.5 shrink-0" /> {item.issue}
                    </div>
                    <p className="text-xs text-muted-foreground pl-5">{item.reason}</p>
                  </div>
                )) : (
                  <>
                    <div className="flex items-center gap-2 text-sm text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Consent verified
                    </div>
                    <div className="flex items-center gap-2 text-sm text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Data anonymized
                    </div>
                    <div className="flex items-center gap-2 text-sm text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Encryption applied
                    </div>
                  </>
                )}
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs font-medium">Why is risk <span className="capitalize font-bold">{riskLevel}</span>?</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {riskLevel === 'low' ? 'All sensitive fields are anonymized and consent is verified.' :
                     riskLevel === 'medium' ? 'Some sensitive fields detected without full consent coverage.' :
                     riskLevel === 'high' ? 'Multiple PII types detected with missing consent records.' :
                     'Critical PII detected with no anonymization and missing consent.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Compliance Status — dynamic */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-purple-500" /> Compliance Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {COMPLIANCE_FRAMEWORKS.map((fw) => {
                  const result = complianceMap[fw];
                  const label = fw === 'iso27001' ? 'ISO 27001' : fw.toUpperCase();
                  return (
                    <div key={fw} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {result?.status === 'compliant'
                          ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                          : result?.status === 'partial'
                          ? <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          : <XCircle className="h-4 w-4 text-muted-foreground" />}
                        <span className="text-sm">{label}</span>
                      </div>
                      <Badge variant={result?.status === 'compliant' ? 'success' : result?.status === 'partial' ? 'warning' : 'info'}>
                        {result ? result.status.replace('_', ' ') : 'Not checked'}
                      </Badge>
                    </div>
                  );
                })}
                <div className="mt-2 pt-3 border-t border-border">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Overall Compliance</span>
                    <span>{scores?.complianceScore ?? 0}%</span>
                  </div>
                  <Progress value={scores?.complianceScore ?? 0} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* AI Recommendations — dynamic from scan data */}
            <Card className="border-blue-500/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Brain className="h-4 w-4 text-blue-500" /> AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recommendations.length ? recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <ChevronRight className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-muted-foreground">{rec}</p>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center py-4">Run a privacy scan to get AI recommendations</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: t('sensitiveData'), value: scores?.sensitiveDataCount ?? 0, icon: AlertTriangle },
              { label: t('activeConsents'), value: data?.activeConsents ?? 0, icon: Shield },
              { label: t('aiRequests'), value: aiTotal, icon: Activity },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <ActivityChart data={data?.activityTrend ?? []} />
            <RiskChart data={data?.riskDistribution ?? []} />
          </div>

          {/* Privacy Timeline + Recent AI */}
          <div className="grid lg:grid-cols-2 gap-6">

            {/* Privacy Timeline — from real scans */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4" /> Privacy Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data?.recentScans?.length ? (
                  <div className="relative pl-4 border-l border-border space-y-4">
                    {data.recentScans.slice(0, 3).flatMap((scan) => [
                      { label: `Document Uploaded (${scan.classification.replace('_', ' ')})`, color: 'bg-blue-500', time: scan.createdAt },
                      { label: `${scan.sensitiveItems?.length ?? 0} Sensitive Fields Detected`, color: 'bg-orange-500', time: scan.createdAt },
                      { label: `Privacy Score: ${scan.privacyScore}% · Risk: ${scan.riskLevel}`, color: scan.riskLevel === 'low' ? 'bg-green-500' : scan.riskLevel === 'medium' ? 'bg-yellow-500' : 'bg-red-500', time: scan.createdAt },
                      { label: 'Data Anonymized & Audit Log Generated', color: 'bg-purple-500', time: scan.createdAt },
                    ]).map((event, i) => (
                      <div key={i} className="relative flex items-start gap-3">
                        <div className={`absolute -left-[1.35rem] mt-1.5 h-2.5 w-2.5 rounded-full ${event.color}`} />
                        <div>
                          <p className="text-sm">{event.label}</p>
                          <p className="text-[10px] text-muted-foreground">{formatDate(event.time)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">{t('noScans')}</p>
                )}
              </CardContent>
            </Card>

            {/* Recent AI Requests */}
            <Card>
              <CardHeader><CardTitle className="text-base">{t('recentAI')}</CardTitle></CardHeader>
              <CardContent>
                {data?.recentAIRequests?.length ? data.recentAIRequests.map((req) => (
                  <div key={req._id} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium capitalize">{req.provider} · {req.piiRemoved} PII removed</p>
                      <p className="text-xs text-muted-foreground">{formatDate(req.createdAt)}</p>
                      {req.blockedReason && <p className="text-xs text-red-400 mt-0.5">{req.blockedReason}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={req.status === 'completed' ? 'success' : req.status === 'blocked' ? 'danger' : 'info'}>
                        {req.status}
                      </Badge>
                      <span className={`text-xs capitalize ${getRiskColor(req.riskLevel)}`}>{req.riskLevel}</span>
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center py-8">{t('noAI')}</p>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
