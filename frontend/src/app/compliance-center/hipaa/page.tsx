'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { complianceService } from '@/services/compliance.service';
import { ComplianceReport } from '@/types/compliance';
import { Loader2 } from 'lucide-react';

export default function HIPAAPage() {
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complianceService.check('hipaa')
      .then((res) => setReport(res.data.data as ComplianceReport))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute>
      <DashboardLayout title="HIPAA Compliance">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : report && (
          <div className="space-y-6 max-w-3xl">
            <Card>
              <CardContent className="pt-6">
                <p className="text-4xl font-bold">{report.score}%</p>
                <Badge className="mt-2" variant={report.status === 'compliant' ? 'success' : report.status === 'non_compliant' ? 'danger' : 'warning'}>
                  {report.status.replace('_', ' ')}
                </Badge>
                <Progress value={report.score} className="h-3 mt-4" />
                <p className="text-sm text-muted-foreground mt-3">
                  Health Insurance Portability and Accountability Act — PHI protection requirements
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">HIPAA Findings ({report.findings.length})</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {report.findings.map((f, i) => (
                  <div key={i} className="p-4 rounded-lg bg-secondary/30 border-l-2 border-red-500/50">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={f.severity === 'critical' ? 'danger' : 'warning'}>{f.severity}</Badge>
                      <span className="font-medium text-sm">{f.category}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{f.description}</p>
                    <p className="text-sm text-primary mt-2">→ {f.recommendation}</p>
                  </div>
                ))}
                {!report.findings.length && (
                  <p className="text-center text-green-400 py-4">All HIPAA checks passed!</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
