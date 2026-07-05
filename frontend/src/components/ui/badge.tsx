import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' | 'premium';
  animated?: boolean;
  pulse?: boolean;
}

export function Badge({ className, variant = 'default', animated = false, pulse = false, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/40 hover:border-blue-500/70',
    success: 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/40 hover:border-green-500/70 shadow-lg shadow-green-500/10',
    warning: 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/40 hover:border-yellow-500/70 shadow-lg shadow-yellow-500/10',
    danger: 'bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/40 hover:border-red-500/70 shadow-lg shadow-red-500/10',
    info: 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-500/40 hover:border-blue-500/70 shadow-lg shadow-blue-500/10',
    secondary: 'bg-slate-700/40 text-slate-300 border-slate-600/50 hover:border-slate-500',
    premium: 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/40 hover:border-amber-500/70 shadow-lg shadow-amber-500/10',
  };

  const badgeContent = (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-200',
        variants[variant],
        pulse && 'animate-pulse',
        className
      )}
      {...props}
    />
  );

  if (animated) {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      >
        {badgeContent}
      </motion.div>
    );
  }

  return badgeContent;
}
