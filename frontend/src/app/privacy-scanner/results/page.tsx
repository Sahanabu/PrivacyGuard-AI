'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, Shield, AlertTriangle, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { scannerService } from '@/services/scanner.service';
import { Scan } from '@/types/scan';
import { getRiskBg, getClassificationColor } from '@/lib/utils';

function ResultsContent() {
  const [scan, setScan] = useState<Scan | null>(null);
  const [recommendations, setRecommendations] = useState('');
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const scanId = searchParams.get('id');

  useEffect(() => {
    if (!scanId) return;
    scannerService.getScanById(scanId)
      .then((res) => setScan(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));

    scannerService.getRecommendations(scanId)
      .then((res) => setRecommendations(res.data.data.recommendations))
      .catch(() => {});
  }, [scanId]);

  if (loading) {
    return (
      <DashboardLayout title="Scan Results">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!scan) {
    return (
      <DashboardLayout title="Scan Results">
        <p className="text-center text-muted-foreground">Scan not found</p>
      </DashboardLayout>
    );
  }

  const highlightText = (text: string) => {
    if (!scan.sensitiveItems?.length) return text;
    let result = text;
    const sorted = [...scan.sensitiveItems]
      .filter((item) => item.position?.start != null && item.position?.end != null)
      .sort((a, b) => b.position.start - a.position.start);
    for (const item of sorted) {
      const highlight = `<mark class="bg-red-500/30 text-red-300 px-1 rounded">${item.value}</mark>`;
      result = result.slice(0, item.position.start) + highlight + result.slice(item.position.end);
    }
    return result;
  };

  return (
    <DashboardLayout title="Scan Results">
      <div className="space-y-6">
        <Link href="/privacy-scanner/upload" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" /> New Scan
        </Link>

        {/* Summary */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-3xl font-bold">{scan.privacyScore}%</p>
              <p className="text-sm text-muted-foreground">Privacy Score</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <AlertTriangle className="h-8 w-8 text-orange-400 mx-auto mb-2" />
              <p className="text-3xl font-bold">{scan.sensitiveItems.length}</p>
              <p className="text-sm text-muted-foreground">Sensitive Items</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${getRiskBg(scan.riskLevel)}`}>
                {scan.riskLevel}
              </div>
              <p className="text-sm text-muted-foreground mt-2">Risk Level</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <div className={`inline-block h-3 w-3 rounded-full ${getClassificationColor(scan.classification)} mb-2`} />
              <p className="text-sm font-medium capitalize">{scan.classification.replace('_', ' ')}</p>
              <p className="text-sm text-muted-foreground">Classification</p>
            </CardContent>
          </Card>
        </div>

        {/* Before / After */}
        <Tabs defaultValue="comparison">
          <TabsList>
            <TabsTrigger value="comparison">Before & After</TabsTrigger>
            <TabsTrigger value="detected">Detected PII ({scan.sensitiveItems.length})</TabsTrigger>
            <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="comparison">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader><CardTitle className="text-base text-red-400">Before (Original)</CardTitle></CardHeader>
                <CardContent>
                  {scan.originalText ? (
                    <div
                      className="p-4 rounded-lg bg-background/50 font-mono text-sm whitespace-pre-wrap max-h-96 overflow-auto"
                      dangerouslySetInnerHTML={{ __html: highlightText(scan.originalText) }}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">Original text not available</p>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base text-green-400">After (Anonymized)</CardTitle></CardHeader>
                <CardContent>
                  {scan.anonymizedText ? (
                    <div className="p-4 rounded-lg bg-background/50 font-mono text-sm whitespace-pre-wrap max-h-96 overflow-auto">
                      {scan.anonymizedText}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">Anonymized text not available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="detected">
            <Card>
              <CardContent className="pt-6">
                {scan.sensitiveItems?.length ? (
                  <div className="space-y-3">
                    {scan.sensitiveItems.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 flex-wrap gap-2">
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge variant="danger">{item.type.replace('_', ' ')}</Badge>
                          <span className="font-mono text-sm text-red-400">{item.value}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-mono text-sm text-green-400">
                            {item.maskedValue || '*'.repeat(Math.min(item.value?.length ?? 8, 8))}
                          </span>
                          {item.confidence && (
                            <Badge variant="info" className="text-[10px]">
                              {Math.round(item.confidence * 100)}% confidence
                            </Badge>
                          )}
                        </div>
                        <Badge variant={item.classification === 'highly_confidential' ? 'danger' : 'warning'}>
                          {item.classification?.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    <p>No sensitive data detected</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {scan.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                      <span className="text-primary font-bold">{i + 1}.</span>
                      <p className="text-sm">{rec}</p>
                    </div>
                  ))}
                </div>
                {recommendations && (
                  <div className="mt-6 p-4 rounded-lg border border-primary/20 bg-primary/5">
                    <h4 className="font-semibold mb-2 text-primary">AI Analysis</h4>
                    <p className="text-sm whitespace-pre-wrap">{recommendations}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

export default function ResultsPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
        <ResultsContent />
      </Suspense>
    </ProtectedRoute>
  );
}
