'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ComplianceBarChart } from '@/components/analytics/Charts';
import { adminService } from '@/services/chatbot.service';
import { Users, Scan, Brain, Shield } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [analytics, setAnalytics] = useState<{ complianceByFramework: Array<{ _id: string; avgScore: number; count: number }> } | null>(null);

  useEffect(() => {
    adminService.getStats().then((res) => {
      const d = res.data.data as Record<string, unknown>;
      setStats({
        totalUsers: d.totalUsers as number,
        totalScans: d.totalScans as number,
        totalAIRequests: d.totalAIRequests as number,
        blockedRequests: d.blockedRequests as number,
      });
    }).catch(console.error);
    adminService.getAnalytics().then((res) => setAnalytics(res.data.data as typeof analytics)).catch(console.error);
  }, []);

  return (
    <ProtectedRoute adminOnly>
      <DashboardLayout title="Privacy Analytics">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users },
            { label: 'Total Scans', value: stats.totalScans, icon: Scan },
            { label: 'AI Requests', value: stats.totalAIRequests, icon: Brain },
            { label: 'Blocked Requests', value: stats.blockedRequests, icon: Shield },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-6 flex items-center gap-4">
                <s.icon className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{s.value || 0}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {analytics?.complianceByFramework && (
          <ComplianceBarChart data={analytics.complianceByFramework} />
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
