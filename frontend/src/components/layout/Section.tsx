'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  icon?: ReactNode;
  variant?: 'default' | 'accent' | 'gradient';
}

export function Section({ title, description, children, icon, variant = 'default' }: SectionProps) {
  const variantClasses = {
    default: '',
    accent: 'bg-slate-900/40 rounded-2xl p-6',
    gradient: 'relative rounded-2xl p-6 overflow-hidden',
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={variantClasses[variant]}
    >
      {variant === 'gradient' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-gradient-to-br from-blue-500 to-purple-500" />
        </>
      )}
      
      <div className="relative z-10">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {icon && (
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                  {icon}
                </div>
              )}
              <h2 className="text-2xl font-bold text-white">{title}</h2>
            </div>
            {description && (
              <p className="text-sm text-muted-foreground max-w-2xl">{description}</p>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {children}
        </div>
      </div>
    </motion.section>
  );
}
