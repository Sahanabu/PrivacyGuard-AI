'use client';

import { useState } from 'react';
import { Bell, Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/hooks/useNotifications';
import { useI18n } from '@/context/I18nContext';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { t } = useI18n();

  const severityVariant = (s: string) => {
    if (s === 'critical' || s === 'high') return 'danger';
    if (s === 'medium') return 'warning';
    return 'info';
  };

  return (
    <div className="relative">
      <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} className="relative">
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 z-50 glass-card p-0 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-3 border-b border-border">
              <span className="font-semibold text-sm">{t('notifications')}</span>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <Check className="h-3 w-3" /> {t('markAllRead')}
                  </button>
                )}
                <Link href="/notifications" onClick={() => setOpen(false)} className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1">
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length ? notifications.slice(0, 20).map((n) => (
                <button
                  key={n._id}
                  onClick={() => !n.read && markAsRead(n._id)}
                  className={cn(
                    'w-full text-left p-3 border-b border-border/50 hover:bg-white/5 transition-colors',
                    !n.read && 'bg-primary/5'
                  )}
                >
                  <div className="flex items-start gap-2">
                    <Badge variant={severityVariant(n.severity)} className="text-[10px] shrink-0 mt-0.5">
                      {n.severity}
                    </Badge>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{n.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{formatDate(n.createdAt)}</p>
                    </div>
                  </div>
                </button>
              )) : (
                <p className="text-sm text-muted-foreground text-center py-8">{t('noNotifications')}</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
