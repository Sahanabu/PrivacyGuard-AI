'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminRolesPage() {
  return (
    <ProtectedRoute adminOnly>
      <DashboardLayout title="Role Management">
        <Card>
          <CardHeader><CardTitle className="text-base">RBAC Roles</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { role: 'admin', desc: 'Full system access, user management, analytics' },
              { role: 'compliance_officer', desc: 'Compliance reports, audit logs, risk monitoring' },
              { role: 'user', desc: 'Privacy scanner, consent, AI assistant, personal dashboard' },
            ].map((r) => (
              <div key={r.role} className="p-4 rounded-lg bg-secondary/30">
                <p className="font-medium capitalize">{r.role.replace('_', ' ')}</p>
                <p className="text-sm text-muted-foreground">{r.desc}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
