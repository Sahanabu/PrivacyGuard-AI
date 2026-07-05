'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useNotifications } from '@/hooks/useNotifications';
import { useI18n } from '@/context/I18nContext';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { t } = useI18n();

  const severityVariant = (s: string) => {
    if (s === 'critical' || s === 'high') return 'danger';
    if (s === 'medium') return 'warning';
    return 'info';
  };

  return (
    <ProtectedRoute>
      <DashboardLayout title={t('notifications')}>
        <div className="max-w-2xl">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-muted-foreground">{notifications.length} total · {unreadCount} unread</p>
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                <Check className="h-3 w-3 mr-1" /> {t('markAllRead')}
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {notifications.length ? notifications.map((n) => (
              <Card
                key={n._id}
                className={cn('cursor-pointer transition-colors hover:border-primary/30', !n.read && 'border-primary/20 bg-primary/5')}
                onClick={() => !n.read && markAsRead(n._id)}
              >
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start gap-3">
                    <Badge variant={severityVariant(n.severity)} className="text-[10px] shrink-0 mt-0.5">
                      {n.severity}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className={cn('text-sm font-medium', !n.read && 'text-foreground')}>{n.title}</p>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-2">{formatDate(n.createdAt)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <Card><CardContent className="py-16 text-center text-muted-foreground">{t('noNotifications')}</CardContent></Card>
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
