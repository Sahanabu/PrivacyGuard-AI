'use client';

import { Sidebar } from './Sidebar';
import { ThemeSwitcher } from './ThemeSwitcher';
import { Button } from '@/components/ui/button';
import { NotificationBell } from './NotificationBell';
import { useTheme } from '@/context/ThemeContext';

export function DashboardLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  const { resolvedTheme } = useTheme();

  return (
    <div className={`min-h-screen ${
      resolvedTheme === 'light' 
        ? 'bg-gradient-to-br from-white via-slate-50 to-blue-50' 
        : 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950'
    }`}>
      <Sidebar />
      <div className="lg:pl-64">
        {/* Enhanced Header */}
        <header className={`sticky top-0 z-30 flex h-16 items-center justify-between border-b backdrop-blur-xl px-6 shadow-lg ${
          resolvedTheme === 'light'
            ? 'border-slate-200/50 bg-white/60'
            : 'border-slate-700/50 bg-slate-900/80'
        }`}>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {title || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <ThemeSwitcher />
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6 space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}
