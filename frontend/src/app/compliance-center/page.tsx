'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileCheck, Play, Loader2, CheckCircle, XCircle, Bot,
  ChevronDown, ChevronUp, ExternalLink, Info, X,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { complianceService } from '@/services/compliance.service';
import { ComplianceReport, ComplianceControl } from '@/types/compliance';
import { COMPLIANCE_FRAMEWORKS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/context/I18nContext';

// ─── Severity helpers ────────────────────────────────────────────────────────

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

const SEVERITY_CONFIG = {
  critical: { label: 'Critical', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
  high:     { label: 'High',     className: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  medium:   { label: 'Medium',   className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  low:      { label: 'Low',      className: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
};

const cardVariants = {
  hidden: { opacity: 0, y: 25 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', damping: 15 } }
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

function SeverityBadge({ severity }: { severity: string }) {
  const cfg = SEVERITY_CONFIG[severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.low;
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

// ─── Module deep-link map ─────────────────────────────────────────────────────

const MODULE_LINKS: Record<string, { label: string; href: string }> = {
  consent:        { label: 'Open Consent →',       href: '/consent-management' },
  consent_management: { label: 'Open Consent →',   href: '/consent-management' },
  encryption:     { label: 'Open Scanner →',        href: '/privacy-scanner' },
  cryptography:   { label: 'Open Scanner →',        href: '/privacy-scanner' },
  data_minimization: { label: 'Open Scanner →',     href: '/privacy-scanner' },
  audit_controls: { label: 'View Audit Logs →',     href: '/reports/audit-reports' },
  operations_security: { label: 'View Audit Logs →', href: '/reports/audit-reports' },
  data_retention: { label: 'Go to Settings →',      href: '/settings' },
  storage_limitation: { label: 'Go to Settings →',  href: '/settings' },
  retention:      { label: 'Go to Settings →',      href: '/settings' },
};

function getModuleLink(category: string) {
  const key = category.toLowerCase().replace(/[^a-z_]/g, '_').replace(/__+/g, '_');
  // try exact, then partial match
  if (MODULE_LINKS[key]) return MODULE_LINKS[key];
  for (const [k, v] of Object.entries(MODULE_LINKS)) {
    if (key.includes(k) || k.includes(key.split('_')[0])) return v;
  }
  return null;
}

// ─── Details Dialog ───────────────────────────────────────────────────────────

function ControlDetailDialog({
  ctrl,
  framework,
  onClose,
}: {
  ctrl: ComplianceControl;
  framework: string;
  onClose: () => void;
}) {
  const link = getModuleLink(ctrl.category);
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <SeverityBadge severity={ctrl.severity} />
                <span className="text-xs text-muted-foreground uppercase">{framework}</span>
              </div>
              <CardTitle className="text-base">{ctrl.category}</CardTitle>
            </div>
            <button onClick={onClose} title="Close dialog" className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {/* Status */}
          <div className="flex items-center gap-2">
            {ctrl.passed
              ? <CheckCircle className="h-4 w-4 text-green-400" />
              : <XCircle className="h-4 w-4 text-red-400" />}
            <span className={ctrl.passed ? 'text-green-400' : 'text-red-400'}>
              {ctrl.passed ? 'Passed' : 'Failed'}
            </span>
          </div>

          {/* Description */}
          <div className="p-3 rounded-lg bg-secondary/50">
            <p className="text-xs text-muted-foreground mb-1">What was checked</p>
            <p>{ctrl.description}</p>
          </div>

          {/* Why it failed */}
          {!ctrl.passed && (
            <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
              <p className="text-xs text-muted-foreground mb-1">Why it failed</p>
              <p className="text-red-300">
                {ctrl.category} requirements are not fully met based on your current consent coverage,
                encryption rate, and data retention configuration.
              </p>
            </div>
          )}

          {/* Recommendation */}
          {!ctrl.passed && (
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-xs text-muted-foreground mb-1">Recommended fix</p>
              <p className="text-primary/90">{ctrl.recommendation}</p>
            </div>
          )}

          {/* Module link */}
          {!ctrl.passed && link && (
            <Link href={link.href} onClick={onClose}
              className="flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ExternalLink className="h-3.5 w-3.5" />
              {link.label}
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Framework Card ───────────────────────────────────────────────────────────

function FrameworkCard({
  fw, result, onCheck, loading, isHealthcare,
}: {
  fw: { value: string; label: string; description: string };
  result?: ComplianceReport;
  onCheck: () => void;
  loading: boolean;
  isHealthcare?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [detailCtrl, setDetailCtrl] = useState<ComplianceControl | null>(null);

  const statusVariant = (s: string) =>
    s === 'compliant' ? 'success' : s === 'non_compliant' ? 'danger' : 'warning';

  const passed = result?.controls?.filter((c) => c.passed).length ?? 0;
  const total  = result?.controls?.length ?? 0;

  // Sort failed controls by severity priority
  const failed = (result?.controls?.filter((c) => !c.passed) ?? [])
    .slice()
    .sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 3) - (SEVERITY_ORDER[b.severity] ?? 3));

  const criticalCount = failed.filter((c) => c.severity === 'critical').length;
  const highCount     = failed.filter((c) => c.severity === 'high').length;

  const borderClass = result
    ? result.status === 'non_compliant' ? 'border-red-500/30'
    : result.status === 'compliant'     ? 'border-green-500/30'
    : 'border-yellow-500/30'
    : '';

  return (
    <>
      {detailCtrl && (
        <ControlDetailDialog
          ctrl={detailCtrl}
          framework={fw.label}
          onClose={() => setDetailCtrl(null)}
        />
      )}

      <motion.div
        variants={cardVariants}
        whileHover={{ y: -5, scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Card className={`${borderClass} h-full transition-shadow hover:shadow-lg`}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <FileCheck className="h-5 w-5 text-primary mb-1" />
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base">{fw.label}</CardTitle>
                  {isHealthcare && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
                      Healthcare
                    </span>
                  )}
                </div>
                <CardDescription className="text-xs mt-0.5">{fw.description}</CardDescription>
              </div>
              {result && (
                <Badge variant={statusVariant(result.status)} className="shrink-0">
                  {result.status.replace('_', ' ')}
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {result ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Score</span>
                  <span className="font-bold">{result.score}%</span>
                </div>
                <Progress
                  value={result.score}
                  className={
                    result.score < 50  ? '[&>div]:bg-red-500' :
                    result.score < 80  ? '[&>div]:bg-yellow-500' :
                    '[&>div]:bg-green-500'
                  }
                />

                <div className="flex gap-3 text-xs flex-wrap">
                  <span className="text-green-400">✓ {passed}/{total} passed</span>
                  {criticalCount > 0 && <span className="text-red-400">● {criticalCount} critical</span>}
                  {highCount > 0     && <span className="text-orange-400">● {highCount} high</span>}
                </div>

                {/* Controls checklist */}
                {total > 0 && (
                  <div className="space-y-1.5">
                    {result.controls!.map((ctrl) => (
                      <div key={ctrl.id} className="flex items-center gap-2 text-xs group">
                        {ctrl.passed
                          ? <CheckCircle className="h-3.5 w-3.5 text-green-400 shrink-0" />
                          : <XCircle    className="h-3.5 w-3.5 text-red-400 shrink-0" />}
                        <span className={ctrl.passed ? 'text-muted-foreground flex-1' : 'text-foreground flex-1'}>
                          {ctrl.category}
                        </span>
                        {!ctrl.passed && (
                          <>
                            <SeverityBadge severity={ctrl.severity} />
                            <button
                              onClick={() => setDetailCtrl(ctrl)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity text-primary"
                              title="View details"
                            >
                              <Info className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Severity-grouped recommendations */}
                {failed.length > 0 && (
                  <div>
                    <button
                      onClick={() => setExpanded(!expanded)}
                      className="flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                    >
                      {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      {expanded ? 'Hide' : 'Show'} {failed.length} fix{failed.length > 1 ? 'es' : ''}
                    </button>

                    <AnimatePresence>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="mt-2 space-y-2 overflow-hidden"
                        >
                          {(['critical', 'high', 'medium', 'low'] as const).map((sev) => {
                            const group = failed.filter((c) => c.severity === sev);
                            if (!group.length) return null;
                            return (
                              <div key={`${fw.value}-${sev}`}>
                                <p className="text-[10px] font-semibold uppercase text-muted-foreground mb-1">
                                  {sev}
                                </p>
                                {group.map((ctrl) => {
                                  const link = getModuleLink(ctrl.category);
                                  return (
                                    <div key={ctrl.id} className="p-2.5 rounded-lg bg-secondary/50 border border-border text-xs space-y-1 mb-1.5">
                                      <div className="flex items-center gap-2">
                                        <SeverityBadge severity={ctrl.severity} />
                                        <span className="font-medium">{ctrl.category}</span>
                                      </div>
                                      <p className="text-muted-foreground">{ctrl.description}</p>
                                      <p className="text-primary/80">→ {ctrl.recommendation}</p>
                                      {link && (
                                        <Link href={link.href}
                                          className="inline-flex items-center gap-1 text-primary hover:underline mt-0.5">
                                          <ExternalLink className="h-3 w-3" />
                                          {link.label}
                                        </Link>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-muted-foreground">Run a check to see compliance status</p>
            )}

          <Button size="sm" variant="outline" className="w-full mt-2" onClick={onCheck} disabled={loading}>
            {loading
              ? <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              : <Play    className="h-3 w-3 mr-1" />}
            {result ? 'Re-check' : 'Run Check'}
          </Button>
        </CardContent>
      </Card>
      </motion.div>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ComplianceCenterPage() {
  const { t } = useI18n();
  const [reports,    setReports]    = useState<ComplianceReport[]>([]);
  const [results,    setResults]    = useState<Record<string, ComplianceReport>>({});
  const [loading,    setLoading]    = useState(false);
  const [checkingFw, setCheckingFw] = useState<string | null>(null);
  const [expandedReport, setExpandedReport] = useState<string | null>(null);

  useEffect(() => {
    complianceService.getReports().then((res) => setReports(res.data.data)).catch(console.error);
  }, []);

  const runCheck = async (framework: string) => {
    setCheckingFw(framework);
    try {
      const res  = await complianceService.check(framework);
      const data = res.data.data as ComplianceReport;
      setResults((prev) => ({ ...prev, [framework]: data }));
      setReports((prev) => [data, ...prev]);
    } catch (e) { console.error(e); }
    finally { setCheckingFw(null); }
  };

  const runAll = async () => {
    setLoading(true);
    try {
      const res = await complianceService.checkAll();
      setResults(res.data.data as Record<string, ComplianceReport>);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  // Overall summary
  const resultValues   = Object.values(results);
  const overallScore   = resultValues.length
    ? Math.round(resultValues.reduce((s, r) => s + r.score, 0) / resultValues.length)
    : null;
  const totalPassed    = resultValues.reduce((s, r) => s + (r.controls?.filter((c) => c.passed).length ?? 0), 0);
  const totalChecks    = resultValues.reduce((s, r) => s + (r.controls?.length ?? 0), 0);
  const totalCritical  = resultValues.reduce((s, r) => s + r.findings.filter((f) => f.severity === 'critical').length, 0);
  const totalHigh      = resultValues.reduce((s, r) => s + r.findings.filter((f) => f.severity === 'high').length, 0);
  const aiGov          = resultValues.find((r) => r.aiGovernance)?.aiGovernance;

  const statusVariant  = (s: string) =>
    s === 'compliant' ? 'success' : s === 'non_compliant' ? 'danger' : 'warning';

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('compliance')}>
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
        >
          <div className="flex justify-between items-center mb-6">
            <p className="text-muted-foreground">{t('complianceSubtitle')}</p>
            <Button onClick={runAll} disabled={loading}>
              {loading
                ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                : <Play    className="h-4 w-4 mr-2" />}
              {t('runAllChecks')}
            </Button>
          </div>

          {/* Overall Summary */}
          {overallScore !== null && (
            <motion.div
              variants={containerVariants}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8"
            >
              <motion.div variants={cardVariants}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-5 text-center">
                    <p className="text-3xl font-bold text-primary">{overallScore}%</p>
                    <p className="text-xs text-muted-foreground mt-1">Overall Compliance</p>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div variants={cardVariants}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-5 text-center">
                    <p className="text-3xl font-bold text-green-400">{totalPassed}</p>
                    <p className="text-xs text-muted-foreground mt-1">Checks Passed</p>
                    <p className="text-xs text-muted-foreground">of {totalChecks}</p>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div variants={cardVariants}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-5 text-center">
                    <p className="text-3xl font-bold text-red-400">{totalCritical}</p>
                    <p className="text-xs text-muted-foreground mt-1">Critical Issues</p>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div variants={cardVariants}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-5 text-center">
                    <p className="text-3xl font-bold text-orange-400">{totalHigh}</p>
                    <p className="text-xs text-muted-foreground mt-1">High Severity</p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}

          {/* Framework Cards */}
          <motion.div
            variants={containerVariants}
            className="grid md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8"
          >
            {COMPLIANCE_FRAMEWORKS.map((fw) => (
              <FrameworkCard
                key={fw.value}
                fw={fw}
                result={results[fw.value]}
                onCheck={() => runCheck(fw.value)}
                loading={checkingFw === fw.value || loading}
                isHealthcare={fw.value === 'hipaa'}
              />
            ))}
          </motion.div>

        {/* AI Governance */}
        {aiGov && (
          <Card className="mb-8 border-primary/20">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                AI Governance
                <Badge variant={aiGov.passed === aiGov.total ? 'success' : 'warning'}>
                  {aiGov.passed}/{aiGov.total} passed
                </Badge>
              </CardTitle>
              <CardDescription>Checks specific to AI data processing compliance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {aiGov.controls.map((ctrl) => {
                  const link = ctrl.id === 'ai_consent'       ? { label: 'Open Consent →',     href: '/consent-management' }
                             : ctrl.id === 'ai_logging'       ? { label: 'View Audit Logs →',   href: '/reports/audit-reports' }
                             : ctrl.id === 'ai_anonymization' ? { label: 'Open Scanner →',      href: '/privacy-scanner' }
                             : null;
                  return (
                    <div
                      key={ctrl.id}
                      className={`p-3 rounded-lg border text-sm ${
                        ctrl.passed
                          ? 'border-green-500/20 bg-green-500/5'
                          : 'border-red-500/20 bg-red-500/5'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {ctrl.passed
                          ? <CheckCircle className="h-4 w-4 text-green-400 shrink-0 mt-0.5" />
                          : <XCircle    className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />}
                        <div className="space-y-1">
                          <p className={`text-xs font-medium ${ctrl.passed ? 'text-green-400' : 'text-red-400'}`}>
                            {ctrl.description}
                          </p>
                          {!ctrl.passed && (
                            <p className="text-xs text-muted-foreground">→ {ctrl.recommendation}</p>
                          )}
                          {!ctrl.passed && link && (
                            <Link href={link.href}
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                              <ExternalLink className="h-3 w-3" />
                              {link.label}
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Report History */}
        <Card>
          <CardHeader><CardTitle className="text-base">{t('complianceReports')}</CardTitle></CardHeader>
          <CardContent>
            {reports.length ? reports.map((report, idx) => {
              const reportId = report._id || report.id || `report-${idx}`;
              return (
                <div key={reportId} className="border-b border-border last:border-0">
                  <div
                    className="flex items-center justify-between py-3 gap-4 cursor-pointer hover:bg-secondary/20 px-1 rounded"
                    onClick={() => setExpandedReport(expandedReport === reportId ? null : reportId)}
                  >
                    <div className="min-w-0">
                      <p className="font-medium uppercase text-sm">{report.framework}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(report.createdAt)} • {report.findings.length} {t('findings')}
                        {report.findings.filter((f) => f.severity === 'critical').length > 0 && (
                          <span className="text-red-400 ml-2">
                            ● {report.findings.filter((f) => f.severity === 'critical').length} critical
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-sm">{report.score}%</span>
                      <Badge variant={statusVariant(report.status)}>
                        {report.status.replace('_', ' ')}
                      </Badge>
                      {expandedReport === reportId
                        ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </div>

                  {/* Expanded findings */}
                  <AnimatePresence>
                    {expandedReport === reportId && report.findings.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="pb-3 px-1 space-y-2 overflow-hidden"
                      >
                        {(['critical', 'high', 'medium', 'low'] as const).map((sev) => {
                          const group = report.findings.filter((f) => f.severity === sev);
                          if (!group.length) return null;
                          return (
                            <div key={`${reportId}-${sev}`}>
                              <p className="text-[10px] font-semibold uppercase text-muted-foreground mb-1">{sev}</p>
                              {group.map((f, i) => {
                                const link = getModuleLink(f.category);
                                return (
                                  <div key={`${f.category}-${i}`} className="p-2.5 rounded-lg bg-secondary/40 text-xs space-y-1 mb-1.5 animate-in fade-in-50 duration-200">
                                    <div className="flex items-center gap-2">
                                      <SeverityBadge severity={f.severity} />
                                      <span className="font-medium">{f.category}</span>
                                    </div>
                                    <p className="text-muted-foreground">{f.description}</p>
                                    <p className="text-primary/80">→ {f.recommendation}</p>
                                    {link && (
                                      <Link href={link.href}
                                        className="inline-flex items-center gap-1 text-primary hover:underline">
                                        <ExternalLink className="h-3 w-3" />
                                        {link.label}
                                      </Link>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }) : (
              <p className="text-center text-muted-foreground py-8">{t('noReports')}</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </DashboardLayout>
  </ProtectedRoute>
  );
}
