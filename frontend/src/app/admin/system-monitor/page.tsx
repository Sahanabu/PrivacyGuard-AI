'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { adminService } from '@/services/chatbot.service';
import { formatDate } from '@/lib/utils';

interface AIRequest {
  _id: string;
  userId: { name: string; email: string };
  provider: string;
  status: string;
  riskLevel: string;
  piiRemoved: number;
  blockedReason?: string;
  createdAt: string;
}

interface SystemStats {
  totalUsers: number;
  totalScans: number;
  totalAIRequests: number;
  blockedRequests: number;
  totalAuditLogs: number;
  recentActivity: Array<{ action: string; status: string; createdAt: string; userId?: { name: string } }>;
}

export default function SystemMonitorPage() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [aiRequests, setAIRequests] = useState<AIRequest[]>([]);

  useEffect(() => {
    adminService.getStats().then((res) => setStats(res.data.data as SystemStats)).catch(console.error);
    adminService.getAIRequests().then((res) => setAIRequests(res.data.data as AIRequest[])).catch(console.error);
  }, []);

  return (
    <ProtectedRoute adminOnly>
      <DashboardLayout title="System Monitor">
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-base">System Overview</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stats && Object.entries({
                'Total Users': stats.totalUsers,
                'Total Scans': stats.totalScans,
                'AI Requests': stats.totalAIRequests,
                'Blocked Requests': stats.blockedRequests,
                'Audit Logs': stats.totalAuditLogs,
              }).map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-bold">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {stats?.recentActivity?.slice(0, 10).map((a, i) => (
                <div key={i} className="flex items-center justify-between text-sm p-2 rounded bg-secondary/30">
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{a.action}</Badge>
                    <span className="text-muted-foreground">{a.userId?.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(a.createdAt)}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader><CardTitle className="text-base">AI Request Monitor</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {aiRequests.slice(0, 15).map((req) => (
                  <div key={req._id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 text-sm">
                    <div>
                      <span className="font-medium">{req.userId?.name}</span>
                      <span className="text-muted-foreground ml-2">{req.provider}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs">PII removed: {req.piiRemoved}</span>
                      <Badge variant={req.status === 'blocked' ? 'danger' : req.status === 'completed' ? 'success' : 'info'}>
                        {req.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
