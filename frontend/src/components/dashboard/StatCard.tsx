'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  description?: string;
  color: 'blue' | 'purple' | 'green' | 'orange' | 'red';
  trend?: number;
}

const colorMap = {
  blue: 'from-blue-500 to-blue-600',
  purple: 'from-purple-500 to-purple-600',
  green: 'from-green-500 to-green-600',
  orange: 'from-orange-500 to-orange-600',
  red: 'from-red-500 to-red-600',
};

const colorBgMap = {
  blue: 'bg-blue-500/10 group-hover:bg-blue-500/20',
  purple: 'bg-purple-500/10 group-hover:bg-purple-500/20',
  green: 'bg-green-500/10 group-hover:bg-green-500/20',
  orange: 'bg-orange-500/10 group-hover:bg-orange-500/20',
  red: 'bg-red-500/10 group-hover:bg-red-500/20',
};

const colorTextMap = {
  blue: 'text-blue-400',
  purple: 'text-purple-400',
  green: 'text-green-400',
  orange: 'text-orange-400',
  red: 'text-red-400',
};

export function StatCard({ icon: Icon, title, value, description, color, trend }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ translateY: -4 }}
      transition={{ duration: 0.2 }}
      className="group"
    >
      <div className="relative p-6 rounded-xl overflow-hidden bg-gradient-to-br from-slate-900/40 to-slate-800/40 border border-slate-700/50 group-hover:border-slate-600 transition-all duration-300">
        {/* Background gradient effect */}
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-gradient-to-br ${colorMap[color]}`} />
        
        {/* Icon background */}
        <div className={`absolute right-0 top-0 w-24 h-24 rounded-full ${colorBgMap[color]} transition-all duration-300 -mr-8 -mt-8`} />
        
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-lg bg-gradient-to-br ${colorMap[color]} text-white shadow-lg group-hover:shadow-xl transition-shadow`}>
              <Icon className="w-5 h-5" />
            </div>
            {trend !== undefined && (
              <div className={`text-sm font-semibold ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
              </div>
            )}
          </div>
          
          <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
          <p className="text-3xl font-bold text-white mb-2">{value}</p>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
