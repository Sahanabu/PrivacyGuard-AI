'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface MetricProps {
  label: string;
  value: number | string;
  unit?: string;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  trend?: number;
  suffix?: string;
}

const colorMap = {
  blue: 'text-blue-400',
  green: 'text-green-400',
  purple: 'text-purple-400',
  orange: 'text-orange-400',
  red: 'text-red-400',
};

const borderMap = {
  blue: 'border-l-blue-500',
  green: 'border-l-green-500',
  purple: 'border-l-purple-500',
  orange: 'border-l-orange-500',
  red: 'border-l-red-500',
};

export function Metric({ label, value, unit, color, trend, suffix }: MetricProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (typeof value === 'number') {
      const interval = setInterval(() => {
        setDisplayValue((prev) => {
          const increment = (value - prev) / 20;
          return prev + increment > value - 1 ? value : prev + increment;
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [value]);

  const numValue = typeof value === 'number' ? Math.floor(displayValue) : value;

  return (
    <motion.div
      whileHover={{ x: 8 }}
      transition={{ duration: 0.2 }}
      className={`p-4 rounded-lg border-l-4 ${borderMap[color]} bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-200`}
    >
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-bold ${colorMap[color]}`}>
          {numValue}
        </span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
        {trend !== undefined && (
          <span className={`text-xs font-semibold ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      {suffix && <p className="text-xs text-muted-foreground mt-1">{suffix}</p>}
    </motion.div>
  );
}
