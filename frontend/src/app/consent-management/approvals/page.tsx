'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { consentService } from '@/services/consent.service';
import { Consent } from '@/types/consent';
import { formatDate } from '@/lib/utils';

export default function ApprovalsPage() {
  const [consents, setConsents] = useState<Consent[]>([]);

  useEffect(() => {
    consentService.getAll('active').then((res) => setConsents(res.data.data)).catch(console.error);
  }, []);

  return (
    <ProtectedRoute>
      <DashboardLayout title="Active Approvals">
        <Link href="/consent-management" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to Consent
        </Link>
        <div className="grid gap-4">
          {consents.filter((c) => c.aiProcessing).map((consent) => (
            <Card key={consent._id}>
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <p className="font-medium">{consent.purpose}</p>
                  <p className="text-sm text-muted-foreground">{consent.dataTypes.join(', ')}</p>
                  <p className="text-xs text-muted-foreground mt-1">Approved: {formatDate(consent.grantedAt)}</p>
                </div>
                <Badge variant="success">AI Approved</Badge>
              </CardContent>
            </Card>
          ))}
          {!consents.filter((c) => c.aiProcessing).length && (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No active AI processing approvals</CardContent></Card>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
