'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { consentService } from '@/services/consent.service';
import { ConsentHistoryItem } from '@/types/consent';
import { formatDate } from '@/lib/utils';

export default function ConsentHistoryPage() {
  const [history, setHistory] = useState<ConsentHistoryItem[]>([]);

  useEffect(() => {
    consentService.getHistory().then((res) => setHistory(res.data.data)).catch(console.error);
  }, []);

  return (
    <ProtectedRoute>
      <DashboardLayout title="Consent History">
        <Link href="/consent-management" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Consent
        </Link>
        <Card>
          <CardHeader><CardTitle className="text-base">Full Consent Audit Trail</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {history.map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30 border-l-2 border-primary">
                  <Badge variant={item.action === 'granted' ? 'success' : item.action === 'withdrawn' ? 'danger' : 'info'}>
                    {item.action}
                  </Badge>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.details}</p>
                    {item.purpose && <p className="text-xs text-muted-foreground mt-1">Purpose: {item.purpose}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(item.timestamp)}</p>
                  </div>
                </div>
              ))}
              {!history.length && <p className="text-center text-muted-foreground py-8">No consent history yet</p>}
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
