'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  color?: 'blue' | 'purple' | 'green' | 'orange' | 'pink';
  delay?: number;
  badge?: string;
  children?: ReactNode;
}

const colorGradients = {
  blue: 'from-blue-600 to-blue-400',
  purple: 'from-purple-600 to-purple-400',
  green: 'from-green-600 to-green-400',
  orange: 'from-orange-600 to-orange-400',
  pink: 'from-pink-600 to-pink-400',
};

const colorBorders = {
  blue: 'hover:border-blue-500/50',
  purple: 'hover:border-purple-500/50',
  green: 'hover:border-green-500/50',
  orange: 'hover:border-orange-500/50',
  pink: 'hover:border-pink-500/50',
};

export function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  color = 'blue',
  delay = 0,
  badge,
  children,
}: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
    >
      <div className={`group relative p-6 rounded-2xl border border-slate-700/50 ${colorBorders[color]} transition-all duration-300 bg-gradient-to-br from-slate-900/50 to-slate-800/50 hover:shadow-2xl hover:shadow-${color}-500/20 overflow-hidden`}>
        {/* Gradient background effect */}
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-br ${colorGradients[color]}`} />
        
        {/* Animated background orb */}
        <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-2xl bg-gradient-to-br ${colorGradients[color]}`} />
        
        <div className="relative z-10">
          {/* Icon */}
          <motion.div 
            className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${colorGradients[color]} text-white mb-4 shadow-lg`}
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 10 }}
          >
            <Icon className="w-6 h-6" />
          </motion.div>
          
          {/* Badge */}
          {badge && (
            <div className="inline-block mb-3 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-300">
              {badge}
            </div>
          )}
          
          {/* Title */}
          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:to-purple-400 group-hover:bg-clip-text transition-all duration-300">
            {title}
          </h3>
          
          {/* Description */}
          <p className="text-sm text-muted-foreground group-hover:text-gray-300 transition-colors duration-300 mb-4">
            {description}
          </p>
          
          {/* Children */}
          {children}
          
          {/* Bottom accent line */}
          <div className={`h-1 w-0 group-hover:w-full bg-gradient-to-r ${colorGradients[color]} transition-all duration-300 rounded-full mt-4`} />
        </div>
      </div>
    </motion.div>
  );
}
