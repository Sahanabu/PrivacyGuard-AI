import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getRiskColor(level: string) {
  const colors: Record<string, string> = {
    low: 'text-green-500',
    medium: 'text-yellow-500',
    high: 'text-orange-500',
    critical: 'text-red-500',
  };
  return colors[level] || 'text-gray-500';
}

export function getRiskBg(level: string) {
  const colors: Record<string, string> = {
    low: 'bg-green-500/20 border-green-500/30',
    medium: 'bg-yellow-500/20 border-yellow-500/30',
    high: 'bg-orange-500/20 border-orange-500/30',
    critical: 'bg-red-500/20 border-red-500/30',
  };
  return colors[level] || 'bg-gray-500/20';
}

export function getClassificationColor(level: string) {
  const colors: Record<string, string> = {
    public: 'bg-green-500',
    internal: 'bg-blue-500',
    confidential: 'bg-yellow-500',
    highly_confidential: 'bg-red-500',
  };
  return colors[level] || 'bg-gray-500';
}
