'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { reportService } from '@/services/report.service';
import { AuditLog } from '@/types/report';
import { formatDate } from '@/lib/utils';

export default function AuditReportsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportService.getAuditLogs()
      .then((res) => setLogs(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((l) =>
    !filter || l.action.includes(filter) || l.resource.includes(filter)
  );

  return (
    <ProtectedRoute>
      <DashboardLayout title="Audit Reports">
        <Link href="/reports" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Reports
        </Link>
        <div className="mb-4">
          <Input placeholder="Filter by action or resource..." value={filter}
            onChange={(e) => setFilter(e.target.value)} className="max-w-sm" />
        </div>
        <Card>
          <CardHeader><CardTitle className="text-base">Audit Trail ({filtered.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {filtered.map((log) => (
                <div key={log._id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 text-sm">
                  <div className="flex items-center gap-3">
                    <Badge variant={log.status === 'success' ? 'success' : log.status === 'failure' ? 'danger' : 'warning'}>
                      {log.action}
                    </Badge>
                    <span className="text-muted-foreground">{log.resource}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(log.createdAt)}</span>
                </div>
              ))}
              {!filtered.length && !loading && (
                <p className="text-center text-muted-foreground py-8">No audit logs found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
