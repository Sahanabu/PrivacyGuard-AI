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

export default function DPDPPage() {
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complianceService.check('dpdp').then((res) => setReport(res.data.data as ComplianceReport)).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute>
      <DashboardLayout title="DPDP Act Compliance">
        {loading ? <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div> : report && (
          <div className="space-y-6 max-w-3xl">
            <Card><CardContent className="pt-6">
              <p className="text-4xl font-bold">{report.score}%</p>
              <Badge className="mt-2" variant={report.status === 'compliant' ? 'success' : 'warning'}>{report.status}</Badge>
              <Progress value={report.score} className="h-3 mt-4" />
            </CardContent></Card>
            <Card><CardHeader><CardTitle className="text-base">DPDP Act Findings</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {report.findings.map((f, i) => (
                  <div key={i} className="p-4 rounded-lg bg-secondary/30">
                    <Badge variant="warning">{f.severity}</Badge>
                    <p className="text-sm mt-2">{f.description}</p>
                    <p className="text-sm text-primary mt-1">→ {f.recommendation}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
