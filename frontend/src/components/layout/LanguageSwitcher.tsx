'use client';

import { useI18n } from '@/context/I18nContext';
import { LANGUAGES } from '@/i18n/translations';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useI18n();

  if (compact) {
    return (
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as typeof language)}
        className="bg-background border border-border rounded-lg px-2 py-1.5 text-sm"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
        ))}
      </select>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {LANGUAGES.map((l) => (
        <Button
          key={l.code}
          variant={language === l.code ? 'default' : 'outline'}
          size="sm"
          onClick={() => setLanguage(l.code)}
        >
          <Globe className="h-3 w-3 mr-1" />
          {l.flag} {l.label}
        </Button>
      ))}
    </div>
  );
}
