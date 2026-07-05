'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

interface ScoreCardProps {
  title: string;
  score: number;
  icon: React.ReactNode;
  color?: string;
  subtitle?: string;
  trend?: number;
}

export function ScoreCard({ title, score, icon, color = 'from-blue-500 to-purple-500', subtitle, trend }: ScoreCardProps) {
  const { resolvedTheme } = useTheme();

  const getTrendColor = () => {
    if (!trend) {
      return resolvedTheme === 'light' ? 'text-slate-400' : 'text-gray-400';
    }
    return trend > 0 
      ? resolvedTheme === 'light' ? 'text-green-600' : 'text-green-400'
      : resolvedTheme === 'light' ? 'text-red-600' : 'text-red-400';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ translateY: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="relative overflow-hidden group interactive-card">
        <div className={cn('absolute inset-0 opacity-5 bg-gradient-to-br', color)} />
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-br from-purple-500 to-blue-500" />
        
        <CardContent className="pt-6 relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className={`text-sm font-medium ${resolvedTheme === 'light' ? 'text-slate-600' : 'text-muted-foreground'}`}>
                {title}
              </p>
              <div className="flex items-baseline gap-2 mt-2">
                <p className={cn(
                  'text-4xl font-bold',
                  resolvedTheme === 'light'
                    ? 'bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent'
                    : 'bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent'
                )}>
                  {score}%
                </p>
                {trend !== undefined && (
                  <span className={cn('text-sm font-semibold', getTrendColor())}>
                    {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                  </span>
                )}
              </div>
              {subtitle && (
                <p className={`text-xs mt-2 ${resolvedTheme === 'light' ? 'text-slate-600' : 'text-muted-foreground'}`}>
                  {subtitle}
                </p>
              )}
            </div>
            <motion.div 
              className={cn('p-4 rounded-xl bg-gradient-to-br text-white shadow-lg group-hover:shadow-xl transition-shadow', color)}
              whileHover={{ rotate: 10, scale: 1.1 }}
            >
              {icon}
            </motion.div>
          </div>
          <div className="space-y-1">
            <Progress value={score} className="h-2" />
            <div className="flex justify-between items-center">
              <span className={`text-xs ${resolvedTheme === 'light' ? 'text-slate-600' : 'text-muted-foreground'}`}>
                Progress
              </span>
              <span className={`text-xs font-semibold ${resolvedTheme === 'light' ? 'text-blue-600' : 'text-primary'}`}>
                {score} points
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
