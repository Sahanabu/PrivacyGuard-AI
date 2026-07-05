'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { complianceService } from '@/services/compliance.service';
import { ComplianceReport } from '@/types/compliance';
import { Loader2 } from 'lucide-react';

function FrameworkDetail({ framework }: { framework: string }) {
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complianceService.check(framework)
      .then((res) => setReport(res.data.data as ComplianceReport))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [framework]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  const titles: Record<string, string> = {
    gdpr: 'GDPR Compliance',
    dpdp: 'DPDP Act Compliance',
    iso27001: 'ISO 27001 Compliance',
    hipaa: 'HIPAA Compliance',
  };

  return (
    <DashboardLayout title={titles[framework] || 'Compliance'}>
      {report && (
        <div className="space-y-6 max-w-3xl">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-4xl font-bold">{report.score}%</p>
                  <Badge variant={report.status === 'compliant' ? 'success' : report.status === 'non_compliant' ? 'danger' : 'warning'} className="mt-2">
                    {report.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
              <Progress value={report.score} className="h-3" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Findings ({report.findings.length})</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {report.findings.map((f, i) => (
                <div key={i} className="p-4 rounded-lg bg-secondary/30 border-l-2 border-orange-500">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={f.severity === 'critical' ? 'danger' : f.severity === 'high' ? 'warning' : 'info'}>{f.severity}</Badge>
                    <span className="font-medium text-sm">{f.category}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                  <p className="text-sm text-primary mt-2">→ {f.recommendation}</p>
                </div>
              ))}
              {!report.findings.length && <p className="text-center text-green-400 py-4">All checks passed!</p>}
            </CardContent>
          </Card>
        </div>
      )}
    </DashboardLayout>
  );
}

export default function GDPRPage() { return <ProtectedRoute><FrameworkDetail framework="gdpr" /></ProtectedRoute>; }
