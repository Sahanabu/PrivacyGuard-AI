'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Upload, FileText, Scan, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/context/I18nContext';

export default function PrivacyScannerPage() {
  const { t } = useI18n();
  return (
    <ProtectedRoute>
      <DashboardLayout title={t('privacyScanner')}>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          <Card className="hover:border-primary/30 transition-colors">
            <CardHeader>
              <Upload className="h-8 w-8 text-primary mb-2" />
              <CardTitle>{t('uploadFiles')}</CardTitle>
              <CardDescription>{t('uploadDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/privacy-scanner/upload">
                <Button className="w-full">{t('uploadScanBtn')} <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/30 transition-colors">
            <CardHeader>
              <FileText className="h-8 w-8 text-primary mb-2" />
              <CardTitle>{t('pasteText')}</CardTitle>
              <CardDescription>{t('pasteDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/privacy-scanner/upload?mode=text">
                <Button variant="outline" className="w-full">{t('scanTextBtn')} <Scan className="ml-2 h-4 w-4" /></Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <h3 className="font-semibold mb-4">{t('detectedPii')}</h3>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {['Names', 'Emails', 'Phones', 'Aadhaar', 'PAN', 'Passport', 'Bank Details', 'Credit Cards', 'Addresses'].map((type) => (
              <div key={type} className="glass-card text-center py-3 text-sm">{type}</div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
