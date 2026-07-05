'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Shield, LayoutDashboard, Scan, ShieldCheck, FileCheck, Bot,
  FileText, Settings, Users, BarChart3, Activity, LogOut, Menu, X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useI18n } from '@/context/I18nContext';
import { NAV_ITEMS, ADMIN_NAV } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, Scan, ShieldCheck, FileCheck, Bot, FileText, Settings, Users, BarChart3, Activity,
};

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { resolvedTheme } = useTheme();
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = user?.role === 'admin' || user?.role === 'compliance_officer';

  const navLabels: Record<string, string> = {
    '/dashboard': t('dashboard'),
    '/privacy-scanner': t('privacyScanner'),
    '/consent-management': t('consent'),
    '/compliance-center': t('compliance'),
    '/ai-assistant': t('aiAssistant'),
    '/reports': t('reports'),
    '/settings': t('settings'),
  };

  const NavLink = ({ href, label, icon }: { href: string; label: string; icon: string }) => {
    const Icon = iconMap[icon] || Shield;
    const active = pathname === href || pathname.startsWith(href + '/');
    const displayLabel = navLabels[href] || label;
    return (
      <Link
        href={href}
        onClick={() => setMobileOpen(false)}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group relative overflow-hidden',
          active
            ? resolvedTheme === 'light'
              ? 'bg-blue-500/20 text-blue-700 border border-blue-500/50 shadow-lg shadow-blue-500/10'
              : 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border border-blue-500/50 shadow-lg shadow-blue-500/20'
            : resolvedTheme === 'light'
            ? 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 hover:border border-transparent hover:border-slate-300'
            : 'text-muted-foreground hover:bg-white/10 hover:text-white hover:border border-transparent hover:border-white/20'
        )}
      >
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
          resolvedTheme === 'light'
            ? 'bg-gradient-to-r from-blue-600/10 to-purple-600/10'
            : 'bg-gradient-to-r from-blue-600/20 to-purple-600/20'
        }`} />
        <Icon className="h-4 w-4 relative z-10" />
        <span className="relative z-10">{displayLabel}</span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo Section */}
      <div className={`relative px-4 py-6 overflow-hidden ${
        resolvedTheme === 'light' 
          ? 'bg-gradient-to-br from-blue-50 to-purple-50'
          : 'bg-gradient-to-br from-blue-600/10 to-purple-600/10'
      }`}>
        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-16 -mt-16 ${
          resolvedTheme === 'light'
            ? 'bg-blue-400/20'
            : 'bg-blue-500/10'
        }`} />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-purple-500/50">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className={`font-bold text-sm ${resolvedTheme === 'light' ? 'text-slate-900' : 'text-white'}`}>PrivacyGuard</p>
            <p className={`text-xs ${resolvedTheme === 'light' ? 'text-slate-600' : 'text-muted-foreground'}`}>AI Privacy Suite</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3">
        <p className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider ${
          resolvedTheme === 'light' 
            ? 'text-slate-500' 
            : 'text-muted-foreground'
        }`}>Navigation</p>
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} {...item} />
        ))}

        {isAdmin && (
          <>
            <p className={`px-3 py-2 mt-6 text-xs font-semibold uppercase tracking-wider ${
              resolvedTheme === 'light' 
                ? 'text-slate-500' 
                : 'text-muted-foreground'
            }`}>Admin Panel</p>
            {ADMIN_NAV.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </>
        )}
      </nav>

      {/* User Section */}
      <div className={`border-t backdrop-blur-sm p-4 ${
        resolvedTheme === 'light'
          ? 'border-slate-200/50 bg-gradient-to-t from-slate-100/50 to-transparent'
          : 'border-slate-700/50 bg-gradient-to-t from-slate-900/50 to-transparent'
      }`}>
        <div className={`flex items-center gap-3 mb-4 p-3 rounded-lg transition-colors ${
          resolvedTheme === 'light'
            ? 'bg-slate-200/30 hover:bg-slate-300/40'
            : 'bg-slate-800/50 hover:bg-slate-800'
        }`}>
          <motion.div 
            className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-lg"
            whileHover={{ scale: 1.1 }}
          >
            {user?.name?.charAt(0) || 'U'}
          </motion.div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium truncate ${resolvedTheme === 'light' ? 'text-slate-900' : 'text-white'}`}>{user?.name}</p>
            <p className={`text-xs truncate capitalize ${resolvedTheme === 'light' ? 'text-slate-600' : 'text-muted-foreground'}`}>{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          className={`w-full justify-start transition-colors ${
            resolvedTheme === 'light'
              ? 'text-slate-600 hover:bg-red-500/20 hover:text-red-700'
              : 'hover:bg-red-500/20 hover:text-red-400'
          }`}
          onClick={logout}
        >
          <LogOut className="h-4 w-4 mr-2" /> {t('signOut')}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass hover:bg-white/10 transition-colors"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <aside className={`hidden lg:flex w-64 flex-col border-r backdrop-blur-xl fixed h-full shadow-lg ${
        resolvedTheme === 'light'
          ? 'border-slate-200/50 bg-gradient-to-b from-white/50 to-slate-100/50'
          : 'border-slate-700/50 bg-gradient-to-b from-slate-900/80 to-slate-950'
      }`}>
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <motion.aside
          initial={{ x: -280 }}
          animate={{ x: 0 }}
          exit={{ x: -280 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`lg:hidden fixed inset-y-0 left-0 z-40 w-64 border-r backdrop-blur-xl shadow-2xl ${
            resolvedTheme === 'light'
              ? 'border-slate-200/50 bg-gradient-to-b from-white to-slate-100'
              : 'border-slate-700/50 bg-gradient-to-b from-slate-900 to-slate-950'
          }`}
        >
          {sidebarContent}
        </motion.aside>
      )}
    </>
  );
}
