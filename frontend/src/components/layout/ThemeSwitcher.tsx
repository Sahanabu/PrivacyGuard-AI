'use client';

import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { Sun, Moon, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const themes = [
    { id: 'light' as const, label: 'Light', icon: Sun },
    { id: 'dark' as const, label: 'Dark', icon: Moon },
    { id: 'system' as const, label: 'System', icon: Monitor },
  ];

  return (
    <div className="relative group">
      <Button
        variant="glass"
        size="icon"
        onClick={() => setOpen(!open)}
        className="hover:bg-white/10 relative"
        title="Theme preferences"
      >
        {theme === 'light' && <Sun className="h-4 w-4" />}
        {theme === 'dark' && <Moon className="h-4 w-4" />}
        {theme === 'system' && <Monitor className="h-4 w-4" />}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`absolute right-0 mt-2 w-48 rounded-lg border backdrop-blur-xl shadow-xl z-50 overflow-hidden ${
              theme === 'light' 
                ? 'border-slate-200/50 bg-gradient-to-br from-white/80 to-slate-100/80' 
                : 'border-slate-700/50 bg-gradient-to-br from-slate-900/95 to-slate-800/95'
            }`}
          >
            <div className="p-3 space-y-1">
              {themes.map((t) => {
                const Icon = t.icon;
                const isActive = theme === t.id;

                return (
                  <motion.button
                    key={t.id}
                    whileHover={{ x: 4 }}
                    onClick={() => {
                      setTheme(t.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? theme === 'light'
                          ? 'bg-gradient-to-r from-blue-500/30 to-purple-500/30 text-blue-600 border border-blue-500/50'
                          : 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border border-blue-500/50'
                        : theme === 'light'
                        ? 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                        : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex-1 text-left">{t.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="active-theme"
                        className={`w-1.5 h-1.5 rounded-full ${theme === 'light' ? 'bg-blue-600' : 'bg-blue-400'}`}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
