'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText, Download, AlertTriangle, Loader2, CheckCircle,
  BarChart3, Shield, Bot, Clock, ChevronDown, ChevronUp,
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { reportService } from '@/services/report.service';
import { RiskReport, ReportPreview, GeneratedReport } from '@/types/report';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/context/I18nContext';

// ─── Constants ────────────────────────────────────────────────────────────────

const REPORT_TYPES = [
  { value: 'privacy',     label: 'Privacy Report',     icon: Shield,      desc: 'Privacy scores, PII findings, anonymization status' },
  { value: 'compliance',  label: 'Compliance Report',  icon: FileText,    desc: 'GDPR, DPDP, ISO 27001 audit results' },
  { value: 'risk',        label: 'Risk Assessment',    icon: AlertTriangle, desc: 'Risk levels, high-risk scans, threat predictions' },
  { value: 'ai_activity', label: 'AI Usage Report',    icon: Bot,         desc: 'AI requests, blocked requests, provider usage' },
  { value: 'consent',     label: 'Consent Report',     icon: CheckCircle, desc: 'Active consents, withdrawals, coverage gaps' },
  { value: 'audit',       label: 'Audit Report',       icon: Clock,       desc: 'Full activity trail and system events' },
];

const RISK_COLORS: Record<string, string> = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

const GENERATE_STEPS = [
  'Collecting scan data...',
  'Analysing compliance records...',
  'Computing risk metrics...',
  'Building executive summary...',
  'Finalising report...',
];

// ─── Mini components ──────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  color = 'text-foreground',
}: {
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-5 text-center">
        <p className={`text-3xl font-bold ${color}`}>{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{label}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const { t } = useI18n();
  const [risk, setRisk] = useState<RiskReport | null>(null);
  const [history, setHistory] = useState<GeneratedReport[]>([]);
  const [preview, setPreview] = useState<ReportPreview | null>(null);
  const [selectedType, setSelectedType] = useState('privacy');

  const [filters, setFilters] = useState({
    dateStart: '',
    dateEnd: '',
    department: '',
    user: '',
    document: '',
    riskLevel: '',
    complianceStandard: '',
  });

  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [expandedReport, setExpandedReport] = useState<string | null>(null);
  const { t: _ } = useI18n();
  void _;

  useEffect(() => {
    reportService.getRiskReport()
      .then((res) => setRisk(res.data.data as RiskReport))
      .catch(console.error);

    reportService.getReports()
      .then((res) => setHistory(res.data.data as GeneratedReport[]))
      .catch(console.error);
  }, []);

  const generateReport = async () => {
    const cleanFilters: Record<string, unknown> = {};
    if (filters.dateStart) cleanFilters.dateStart = filters.dateStart;
    if (filters.dateEnd) cleanFilters.dateEnd = filters.dateEnd;
    if (filters.riskLevel) cleanFilters.riskLevel = filters.riskLevel;
    if (filters.complianceStandard) cleanFilters.complianceStandard = filters.complianceStandard;

    setGenerating(true);
    setGenStep(0);
    setPreview(null);

    // Animate steps
    for (let i = 0; i < GENERATE_STEPS.length; i++) {
      await new Promise((r) => setTimeout(r, 500));
      setGenStep(i + 1);
    }

    try {
      const res = await reportService.generatePrivacyReport(selectedType, cleanFilters);
      const data = res.data.data as GeneratedReport;
      if (data.preview) setPreview(data.preview);
      setHistory((prev) => [data, ...prev]);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
      setGenStep(0);
    }
  };

  const exportCSV = async () => {
    try {
      const res = await reportService.exportAuditCSV();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'audit-logs.csv';
      a.click();
    } catch (e) {
      console.error(e);
    }
  };

  const exportPDF = async () => {
    setExportingPdf(true);
    try {
      const params: Record<string, unknown> = { type: selectedType };
      if (filters.dateStart) params.dateStart = filters.dateStart;
      if (filters.dateEnd) params.dateEnd = filters.dateEnd;
      if (filters.riskLevel) params.riskLevel = filters.riskLevel;

      const res = await reportService.exportPrivacyPDF(params);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedType}-report.pdf`;
      a.click();
    } catch (e) {
      console.error(e);
    } finally {
      setExportingPdf(false);
    }
  };

  const trendData = risk?.trend.map((d) => ({ name: d.label, score: d.score ?? 0, scans: d.scans })) ?? [];
  const piiData = Object.entries(risk?.piiBreakdown ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([type, count]) => ({ name: type.replace('_', ' '), count }));

  const genProgress = generating ? Math.round((genStep / GENERATE_STEPS.length) * 100) : 0;

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('reports')}>
        {/* ── Summary Cards ── */}
        {risk && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <StatCard label="Avg Privacy Score" value={`${risk.avgPrivacyScore}%`} color="text-primary" />
            <StatCard label="Total Scans" value={risk.totalScans} sub={`${risk.highRiskScans} high risk`} color="text-foreground" />
            <StatCard
              label="Compliance Score"
              value={`${risk.avgComplianceScore}%`}
              color={risk.avgComplianceScore >= 80 ? 'text-green-400' : 'text-orange-400'}
            />
            <StatCard label="AI Requests" value={risk.totalAIRequests} sub={`${risk.blockedAIRequests} blocked`} color="text-foreground" />
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* ── Trend Chart ── */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" /> Privacy Score Trend (7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trendData.length ? (
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={trendData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-12">No scan data yet</p>
              )}
            </CardContent>
          </Card>

          {/* ── Risk Distribution ── */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-400" /> Risk Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {risk?.riskDistribution.map(({ level, count }) => (
                <div key={level}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="capitalize">{level}</span>
                    <span>{count}</span>
                  </div>
                  <Progress
                    value={risk.totalScans ? (count / risk.totalScans) * 100 : 0}
                    className={`h-2 ${
                      level === 'critical'
                        ? '[&>div]:bg-red-500'
                        : level === 'high'
                          ? '[&>div]:bg-orange-500'
                          : level === 'medium'
                            ? '[&>div]:bg-yellow-500'
                            : '[&>div]:bg-green-500'
                    }`}
                  />
                </div>
              ))}
              {!risk && <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>}
            </CardContent>
          </Card>
        </div>

        {/* ── PII Breakdown ── */}
        {piiData.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-base">Detected PII Types</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={piiData} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {piiData.map((_, i) => (
                      <Cell key={i} fill="hsl(var(--primary))" fillOpacity={0.7 - i * 0.06} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* ── Report Generator ── */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Generate Report
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Report type selector */}
              <div className="grid grid-cols-2 gap-2">
                {REPORT_TYPES.map((rt) => {
                  const Icon = rt.icon;
                  return (
                    <button
                      key={rt.value}
                      onClick={() => setSelectedType(rt.value)}
                      className={`flex items-start gap-2 p-2.5 rounded-lg border text-left transition-colors ${
                        selectedType === rt.value
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/40'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                      <div>
                        <p className="text-xs font-medium">{rt.label}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight">{rt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Date Range Start</p>
                  <input
                    aria-label="Date Range Start"
                    type="date"
                    value={filters.dateStart}

                    onChange={(e) => setFilters((f) => ({ ...f, dateStart: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Date Range End</p>
                  <input
                    aria-label="Date Range End"
                    type="date"
                    value={filters.dateEnd}

                    onChange={(e) => setFilters((f) => ({ ...f, dateEnd: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
                  <select
                    aria-label="Risk Level"
                    value={filters.riskLevel}

                    onChange={(e) => setFilters((f) => ({ ...f, riskLevel: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">All</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Compliance Standard</p>
                  <input
                    aria-label="Compliance Standard"
                    value={filters.complianceStandard}

                    onChange={(e) => setFilters((f) => ({ ...f, complianceStandard: e.target.value }))}
                    placeholder="gdpr / dpdp / iso27001 / hipaa"
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Generate progress */}
              {generating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{GENERATE_STEPS[Math.max(0, genStep - 1)]}</span>
                    <span>{genProgress}%</span>
                  </div>
                  <Progress value={genProgress} />
                </div>
              )}

              <Button className="w-full" onClick={generateReport} disabled={generating}>
                {generating
                  ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...
                    </>
                  )
                  : (
                    <>
                      <FileText className="h-4 w-4 mr-2" /> Generate {REPORT_TYPES.find((r) => r.value === selectedType)?.label}
                    </>
                  )}
              </Button>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={exportPDF} disabled={exportingPdf}>
                  {exportingPdf ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-1" />
                  )}
                  PDF
                </Button>
                <Button variant="outline" className="flex-1" onClick={exportCSV}>
                  <Download className="h-4 w-4 mr-1" /> CSV
                </Button>
                <Link href="/reports/audit-reports" className="flex-1">
                  <Button variant="ghost" className="w-full text-xs">Audit Logs</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* ── Report Preview / AI Executive Summary ── */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                {preview ? 'Report Preview' : 'AI Risk Predictions'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {preview ? (
                <div className="space-y-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-xs">Generated {formatDate(preview.generatedAt)}</span>
                    <Badge variant="info">{preview.type}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Privacy Score', value: `${preview.summary.avgPrivacyScore}%` },
                      { label: 'Risk Level', value: preview.summary.riskLevel },
                      { label: 'Sensitive Fields', value: preview.summary.totalSensitiveFields },
                      { label: 'Compliance', value: `${preview.summary.avgComplianceScore}%` },
                      { label: 'Active Consents', value: preview.summary.activeConsents },
                      { label: 'AI Requests', value: preview.summary.totalAIRequests },
                    ].map(({ label, value }) => (
                      <div key={label} className="p-2 rounded-lg bg-secondary/50 text-center">
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="font-semibold text-sm">{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Executive Summary */}
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <p className="text-xs font-semibold text-primary mb-2">Executive Summary</p>
                    <ul className="space-y-1">
                      {preview.executiveSummary.map((line, i) => (
                        <li key={i} className="text-xs text-muted-foreground">• {line}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Recommendations */}
                  {preview.recommendations.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-2">Recommendations</p>
                      {preview.recommendations.map((rec, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs mb-1.5">
                          <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                          <span className="text-muted-foreground">{rec}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {risk?.predictions.map((p, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-secondary/50">
                      <AlertTriangle className="h-4 w-4 text-orange-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">{p}</p>
                    </div>
                  ))}
                  {!risk && <p className="text-sm text-muted-foreground text-center py-8">Loading predictions...</p>}
                  <p className="text-xs text-muted-foreground text-center pt-2">Generate a report to see the full preview</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Report History ── */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Report History</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length ? (
              history.map((rep) => (
                <div key={rep._id} className="border-b border-border last:border-0">
                  <div
                    className="flex items-center justify-between py-3 px-1 cursor-pointer hover:bg-secondary/20 rounded gap-4"
                    onClick={() => setExpandedReport(expandedReport === rep._id ? null : rep._id)}
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-sm">{rep.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(rep.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="info" className="text-[10px]">{rep.type}</Badge>
                      {expandedReport === rep._id
                        ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </div>

                  {expandedReport === rep._id && rep.preview && (
                    <div className="pb-3 px-1 space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Privacy Score', value: `${rep.preview.summary.avgPrivacyScore}%` },
                          { label: 'Risk Level', value: rep.preview.summary.riskLevel },
                          { label: 'Sensitive Fields', value: rep.preview.summary.totalSensitiveFields },
                        ].map(({ label, value }) => (
                          <div key={label} className="p-2 rounded-lg bg-secondary/50 text-center">
                            <p className="text-[10px] text-muted-foreground">{label}</p>
                            <p className="font-semibold text-sm">{value}</p>
                          </div>
                        ))}
                      </div>
                      {rep.preview.recommendations.length > 0 && (
                        <div className="space-y-1">
                          {rep.preview.recommendations.map((rec, i) => (
                            <p key={i} className="text-xs text-muted-foreground">• {rec}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">No reports generated yet</p>
            )}
          </CardContent>
        </Card>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

